-- Automatic retention: rooms expire after inactivity, and a scheduled job
-- removes them (cascading to players, gifts, claims, claim_events).

alter table public.rooms
  add column if not exists last_active_at timestamptz not null default now();

create index if not exists rooms_last_active_idx
  on public.rooms (last_active_at);

-- ---------------------------------------------------------------- cleanup

create or replace function public.cleanup_expired()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_rooms int;
  v_rate int;
  v_users int;
begin
  with doomed as (
    delete from public.rooms
    where (status = 'lobby' and last_active_at < now() - interval '24 hours')
       or (status in ('submitting', 'claiming')
           and last_active_at < now() - interval '48 hours')
       or (status = 'revealed' and last_active_at < now() - interval '24 hours')
    returning 1
  )
  select count(*) into v_rooms from doomed;

  delete from public.rate_limits
   where window_start < now() - interval '1 hour';
  get diagnostics v_rate = row_count;

  delete from auth.users u
   where u.is_anonymous
     and u.created_at < now() - interval '7 days'
     and not exists (
       select 1 from public.players p where p.user_id = u.id
     );
  get diagnostics v_users = row_count;

  return jsonb_build_object(
    'rooms', v_rooms,
    'rate_limits', v_rate,
    'users', v_users
  );
end;
$$;

revoke execute on function public.cleanup_expired()
  from public, anon, authenticated;

-- ---------------------------------------------------------------- RPC bumps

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
  perform public.enforce_rpc_limit('join_room', 10, 60, 40);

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

  update public.rooms set last_active_at = now() where id = v_room.id;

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
  perform public.enforce_rpc_limit('start_game', 10, 60, 50);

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

  update public.rooms
     set status = 'submitting', last_active_at = now()
   where id = p_room_id;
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
  perform public.enforce_rpc_limit('submit_gifts', 5, 60, 50);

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

  update public.rooms set last_active_at = now() where id = p_room_id;

  select count(*) into v_all from public.players where room_id = p_room_id;
  select count(distinct owner_player_id) into v_done
    from public.gifts where room_id = p_room_id;

  if v_done >= v_all then
    update public.rooms
       set status = 'claiming', last_active_at = now()
     where id = p_room_id;
  end if;

  return jsonb_build_object(
    'status', (select status from public.rooms where id = p_room_id)
  );
end;
$$;

create or replace function public.claim_gift(
  p_gift_id uuid,
  p_recipient_player_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_gift public.gifts;
  v_room public.rooms;
  v_me public.players;
  v_recipient public.players;
  v_all int;
  v_done int;
begin
  perform public.enforce_rpc_limit('claim_gift', 30, 60, 120);

  select * into v_gift from public.gifts where id = p_gift_id;
  if not found then
    raise exception 'Gift not found';
  end if;

  select * into v_room from public.rooms where id = v_gift.room_id for update;
  if v_room.status <> 'claiming' then
    raise exception 'Gift giving is not open';
  end if;

  select * into v_me
    from public.players
   where room_id = v_room.id and user_id = auth.uid();
  if not found then
    raise exception 'You are not in this room';
  end if;
  if v_gift.owner_player_id = v_me.id then
    raise exception 'You cannot gift your own idea';
  end if;

  select * into v_recipient
    from public.players
   where id = p_recipient_player_id and room_id = v_room.id;
  if not found then
    raise exception 'Recipient is not in this room';
  end if;
  if v_recipient.id = v_me.id then
    raise exception 'You cannot gift to yourself';
  end if;

  if exists (select 1 from public.claims where gift_id = p_gift_id) then
    raise exception 'Someone already chose that gift';
  end if;
  if exists (select 1 from public.claims where player_id = v_me.id) then
    raise exception 'You already chose a gift';
  end if;

  insert into public.claims (room_id, gift_id, player_id, recipient_player_id)
  values (v_room.id, p_gift_id, v_me.id, v_recipient.id);

  insert into public.claim_events (room_id, gift_id)
  values (v_room.id, p_gift_id);

  update public.rooms set last_active_at = now() where id = v_room.id;

  select count(*) into v_all from public.players where room_id = v_room.id;
  select count(*) into v_done from public.claims where room_id = v_room.id;

  if v_done >= v_all then
    update public.rooms
       set status = 'revealed', last_active_at = now()
     where id = v_room.id;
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
  perform public.enforce_rpc_limit('finish_game', 10, 60, 50);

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

  update public.rooms
     set status = 'revealed', last_active_at = now()
   where id = p_room_id;
end;
$$;

-- ---------------------------------------------------------------- schedule

do $$
begin
  perform cron.unschedule('ss-cleanup');
exception
  when others then null;
end $$;

select cron.schedule(
  'ss-cleanup',
  '*/15 * * * *',
  $$select public.cleanup_expired()$$
);
