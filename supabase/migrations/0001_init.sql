-- Secret Santa — schema, RLS, and game RPCs.
-- Apply in the Supabase SQL editor (or `supabase db push`).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- tables

create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  host_id uuid not null references auth.users (id) on delete cascade,
  gifts_per_person int not null default 5 check (gifts_per_person between 2 and 5),
  status text not null default 'lobby'
    check (status in ('lobby', 'submitting', 'claiming', 'revealed')),
  created_at timestamptz not null default now()
);

create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 24),
  joined_at timestamptz not null default now(),
  unique (room_id, user_id)
);

-- Owner is deliberately never exposed to clients before the reveal.
create table if not exists public.gifts (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete cascade,
  owner_player_id uuid not null references public.players (id) on delete cascade,
  text text not null check (char_length(btrim(text)) between 1 and 80),
  created_at timestamptz not null default now()
);

create table if not exists public.claims (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete cascade,
  gift_id uuid not null unique references public.gifts (id) on delete cascade,
  player_id uuid not null references public.players (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (room_id, player_id)
);

create index if not exists players_room_idx on public.players (room_id);
create index if not exists gifts_room_idx on public.gifts (room_id);
create index if not exists gifts_owner_idx on public.gifts (owner_player_id);
create index if not exists claims_room_idx on public.claims (room_id);

-- ---------------------------------------------------------------- helpers

create or replace function public.is_room_member(p_room_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.players
    where room_id = p_room_id and user_id = auth.uid()
  );
$$;

-- ---------------------------------------------------------------- RLS

alter table public.rooms enable row level security;
alter table public.players enable row level security;
alter table public.gifts enable row level security;
alter table public.claims enable row level security;

drop policy if exists rooms_member_read on public.rooms;
create policy rooms_member_read on public.rooms
  for select to authenticated using (public.is_room_member(id));

drop policy if exists players_member_read on public.players;
create policy players_member_read on public.players
  for select to authenticated using (public.is_room_member(room_id));

drop policy if exists claims_member_read on public.claims;
create policy claims_member_read on public.claims
  for select to authenticated using (public.is_room_member(room_id));

-- gifts: no policies and no grants — readable only through security-definer RPCs.

revoke all on public.rooms, public.players, public.gifts, public.claims
  from anon, authenticated;
grant select on public.rooms, public.players, public.claims to authenticated;

-- ---------------------------------------------------------------- realtime

do $$
begin
  alter publication supabase_realtime
    add table public.rooms, public.players, public.claims;
exception
  when duplicate_object then null;
end $$;

-- ---------------------------------------------------------------- RPCs

create or replace function public.create_room(p_name text, p_gifts_per_person int default 5)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_code text;
  v_room_id uuid;
  i int;
  j int;
begin
  if v_uid is null then
    raise exception 'Not signed in';
  end if;
  if char_length(btrim(p_name)) not between 1 and 24 then
    raise exception 'Name must be 1–24 characters';
  end if;
  if p_gifts_per_person not between 2 and 5 then
    raise exception 'Gift ideas per person must be between 2 and 5';
  end if;

  for i in 1..10 loop
    v_code := '';
    for j in 1..6 loop
      v_code := v_code || substr(v_alphabet, 1 + floor(random() * 32)::int, 1);
    end loop;
    begin
      insert into public.rooms (code, host_id, gifts_per_person)
      values (v_code, v_uid, p_gifts_per_person)
      returning id into v_room_id;
      exit;
    exception
      when unique_violation then
        v_room_id := null;
    end;
  end loop;

  if v_room_id is null then
    raise exception 'Could not allocate a room code, try again';
  end if;

  insert into public.players (room_id, user_id, name)
  values (v_room_id, v_uid, btrim(p_name));

  return jsonb_build_object('room_id', v_room_id, 'code', v_code);
end;
$$;

create or replace function public.join_room(p_code text, p_name text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_room public.rooms;
  v_player public.players;
  v_count int;
begin
  if v_uid is null then
    raise exception 'Not signed in';
  end if;

  select * into v_room
    from public.rooms
   where code = upper(btrim(p_code))
   for update;

  if not found then
    raise exception 'Room not found';
  end if;

  select * into v_player
    from public.players
   where room_id = v_room.id and user_id = v_uid;

  if found then
    return jsonb_build_object('room_id', v_room.id, 'code', v_room.code);
  end if;

  if v_room.status <> 'lobby' then
    raise exception 'This game has already started';
  end if;

  select count(*) into v_count from public.players where room_id = v_room.id;
  if v_count >= 10 then
    raise exception 'This room is full (10 players max)';
  end if;

  if char_length(btrim(p_name)) not between 1 and 24 then
    raise exception 'Name must be 1–24 characters';
  end if;

  insert into public.players (room_id, user_id, name)
  values (v_room.id, v_uid, btrim(p_name));

  return jsonb_build_object('room_id', v_room.id, 'code', v_room.code);
end;
$$;

create or replace function public.start_game(p_room_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_room public.rooms;
  v_count int;
begin
  select * into v_room from public.rooms where id = p_room_id for update;
  if not found then
    raise exception 'Room not found';
  end if;
  if v_room.host_id is distinct from auth.uid() then
    raise exception 'Only the host can start the game';
  end if;
  if v_room.status <> 'lobby' then
    raise exception 'The game has already started';
  end if;

  select count(*) into v_count from public.players where room_id = p_room_id;
  if v_count < 2 then
    raise exception 'You need at least 2 players';
  end if;

  update public.rooms set status = 'submitting' where id = p_room_id;
end;
$$;

create or replace function public.submit_gifts(p_room_id uuid, p_texts text[])
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_room public.rooms;
  v_player public.players;
  v_clean text[];
  v_all int;
  v_done int;
begin
  select * into v_room from public.rooms where id = p_room_id for update;
  if not found then
    raise exception 'Room not found';
  end if;
  if v_room.status <> 'submitting' then
    raise exception 'This room is not collecting wishlists right now';
  end if;

  select * into v_player
    from public.players
   where room_id = p_room_id and user_id = auth.uid();
  if not found then
    raise exception 'You are not in this room';
  end if;
  if exists (select 1 from public.gifts where owner_player_id = v_player.id) then
    raise exception 'You already submitted your wishlist';
  end if;

  if p_texts is null
     or array_length(p_texts, 1) is distinct from v_room.gifts_per_person then
    raise exception 'Please submit exactly % gift ideas', v_room.gifts_per_person;
  end if;

  select array_agg(btrim(t)) into v_clean from unnest(p_texts) as t;
  if exists (
    select 1 from unnest(v_clean) as t
    where t is null or char_length(t) not between 1 and 80
  ) then
    raise exception 'Each gift idea must be 1–80 characters';
  end if;

  insert into public.gifts (room_id, owner_player_id, text)
  select p_room_id, v_player.id, t from unnest(v_clean) as t;

  select count(*) into v_all from public.players where room_id = p_room_id;
  select count(distinct owner_player_id) into v_done
    from public.gifts where room_id = p_room_id;

  if v_done >= v_all then
    update public.rooms set status = 'claiming' where id = p_room_id;
  end if;

  return jsonb_build_object(
    'status', (select status from public.rooms where id = p_room_id)
  );
end;
$$;

create or replace function public.claim_gift(p_gift_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_gift public.gifts;
  v_room public.rooms;
  v_me public.players;
  v_all int;
  v_done int;
begin
  select * into v_gift from public.gifts where id = p_gift_id;
  if not found then
    raise exception 'Gift not found';
  end if;

  -- Serialize claims per room so two people cannot take the same gift.
  select * into v_room from public.rooms where id = v_gift.room_id for update;
  if v_room.status <> 'claiming' then
    raise exception 'Gift claiming is not open';
  end if;

  select * into v_me
    from public.players
   where room_id = v_room.id and user_id = auth.uid();
  if not found then
    raise exception 'You are not in this room';
  end if;
  if v_gift.owner_player_id = v_me.id then
    raise exception 'You cannot claim your own gift idea';
  end if;
  if exists (select 1 from public.claims where gift_id = p_gift_id) then
    raise exception 'Someone already claimed that gift';
  end if;
  if exists (select 1 from public.claims where player_id = v_me.id) then
    raise exception 'You already claimed a gift';
  end if;

  insert into public.claims (room_id, gift_id, player_id)
  values (v_room.id, p_gift_id, v_me.id);

  select count(*) into v_all from public.players where room_id = v_room.id;
  select count(*) into v_done from public.claims where room_id = v_room.id;

  if v_done >= v_all then
    update public.rooms set status = 'revealed' where id = v_room.id;
  end if;

  return jsonb_build_object(
    'status', (select status from public.rooms where id = v_room.id)
  );
end;
$$;

create or replace function public.finish_game(p_room_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_room public.rooms;
begin
  select * into v_room from public.rooms where id = p_room_id for update;
  if not found then
    raise exception 'Room not found';
  end if;
  if v_room.host_id is distinct from auth.uid() then
    raise exception 'Only the host can finish the game';
  end if;
  if v_room.status <> 'claiming' then
    raise exception 'There is nothing to finish yet';
  end if;

  update public.rooms set status = 'revealed' where id = p_room_id;
end;
$$;

create or replace function public.get_state(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_room public.rooms;
  v_me public.players;
  v_players jsonb := '[]'::jsonb;
  v_pool jsonb;
  v_reveal jsonb;
begin
  select * into v_room from public.rooms where code = upper(btrim(p_code));
  if not found then
    raise exception 'Room not found';
  end if;

  select * into v_me
    from public.players
   where room_id = v_room.id and user_id = v_uid;

  select coalesce(jsonb_agg(jsonb_build_object(
           'id', p.id,
           'name', p.name,
           'is_host', p.user_id = v_room.host_id,
           'submitted', exists (
             select 1 from public.gifts g where g.owner_player_id = p.id
           ),
           'claimed', exists (
             select 1 from public.claims c where c.player_id = p.id
           )
         ) order by p.joined_at, p.id), '[]'::jsonb)
    into v_players
    from public.players p
   where p.room_id = v_room.id;

  if v_me.id is not null and v_room.status in ('claiming', 'revealed') then
    select coalesce(jsonb_agg(jsonb_build_object(
             'id', g.id,
             'text', g.text,
             'is_mine', g.owner_player_id = v_me.id,
             'claimed', c.id is not null,
             'claimed_by_me', coalesce(c.player_id = v_me.id, false)
           ) order by g.created_at, g.id), '[]'::jsonb)
      into v_pool
      from public.gifts g
      left join public.claims c on c.gift_id = g.id
     where g.room_id = v_room.id;
  end if;

  if v_me.id is not null and v_room.status = 'revealed' then
    select coalesce(jsonb_agg(jsonb_build_object(
             'gift_id', g.id,
             'gift', g.text,
             'owner', op.name,
             'claimer', cp.name,
             'claimer_id', c.player_id
           ) order by g.created_at, g.id), '[]'::jsonb)
      into v_reveal
      from public.gifts g
      join public.players op on op.id = g.owner_player_id
      left join public.claims c on c.gift_id = g.id
      left join public.players cp on cp.id = c.player_id
     where g.room_id = v_room.id;
  end if;

  return jsonb_build_object(
    'room', jsonb_build_object(
      'id', v_room.id,
      'code', v_room.code,
      'status', v_room.status,
      'gifts_per_person', v_room.gifts_per_person,
      'host_id', v_room.host_id,
      'player_count', (select count(*) from public.players where room_id = v_room.id)
    ),
    'me', case when v_me.id is null then null else jsonb_build_object(
      'id', v_me.id,
      'name', v_me.name,
      'is_host', v_room.host_id = v_uid,
      'submitted', exists (
        select 1 from public.gifts g where g.owner_player_id = v_me.id
      ),
      'claimed_gift_id', (
        select c.gift_id from public.claims c where c.player_id = v_me.id
      )
    ) end,
    'players', v_players,
    'pool', v_pool,
    'reveal', v_reveal
  );
end;
$$;

-- ---------------------------------------------------------------- grants

revoke execute on all functions in schema public from public;
revoke execute on all functions in schema public from anon;
grant execute on all functions in schema public to authenticated;
