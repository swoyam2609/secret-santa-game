-- Security follow-ups from the audit:
-- 1. Per-IP limits must not trust the client-controlled first X-Forwarded-For hop.
-- 2. The claimer↔gift mapping must not be readable before the reveal; realtime
--    gets a claimer-free claim_events table instead.
-- 3. Pool order must not group gifts by owner (created_at is transaction-constant).

create or replace function public.enforce_rpc_limit(
  p_action text,
  p_limit int,
  p_window_seconds int,
  p_ip_limit int default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid text := coalesce(auth.uid()::text, 'anon');
  v_headers jsonb;
  v_ip text;
  v_xff text;
  v_xff_parts text[];
begin
  perform public.check_rate_limit(
    'u:' || v_uid || ':' || p_action, p_limit, p_window_seconds
  );

  if p_ip_limit is not null then
    v_headers := coalesce(
      nullif(current_setting('request.headers', true), '')::jsonb,
      '{}'::jsonb
    );

    -- Supabase's edge sets sb-forwarded-for / cf-connecting-ip. The first
    -- X-Forwarded-For hop is client-controlled, so only its last hop is used.
    v_ip := nullif(btrim(v_headers ->> 'sb-forwarded-for'), '');
    if v_ip is null then
      v_ip := nullif(btrim(v_headers ->> 'cf-connecting-ip'), '');
    end if;
    if v_ip is null then
      v_xff := coalesce(v_headers ->> 'x-forwarded-for', '');
      v_xff_parts := string_to_array(v_xff, ',');
      v_ip := nullif(btrim(v_xff_parts[array_length(v_xff_parts, 1)]), '');
    end if;

    perform public.check_rate_limit(
      'ip:' || coalesce(v_ip, 'unknown') || ':' || p_action,
      p_ip_limit,
      p_window_seconds
    );
  end if;
end;
$$;

-- ---------------------------------------------------------------- claim events

create table if not exists public.claim_events (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete cascade,
  gift_id uuid not null references public.gifts (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists claim_events_room_idx
  on public.claim_events (room_id);

alter table public.claim_events enable row level security;
revoke all on public.claim_events from anon, authenticated;
grant select on public.claim_events to authenticated;

drop policy if exists claim_events_member_read on public.claim_events;
create policy claim_events_member_read on public.claim_events
  for select to authenticated using (private.is_room_member(room_id));

do $$
begin
  alter publication supabase_realtime add table public.claim_events;
exception
  when duplicate_object then null;
end $$;

-- claims is now internal-only: no client reads, no realtime payloads.
drop policy if exists claims_member_read on public.claims;
revoke select on public.claims from authenticated;

do $$
begin
  alter publication supabase_realtime drop table public.claims;
exception
  when undefined_object then null;
end $$;

-- ---------------------------------------------------------------- claim_gift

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
  perform public.enforce_rpc_limit('claim_gift', 30, 60, 120);

  select * into v_gift from public.gifts where id = p_gift_id;
  if not found then
    raise exception 'Gift not found';
  end if;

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

  -- Claimer-free event so realtime can notify the room without leaking who.
  insert into public.claim_events (room_id, gift_id)
  values (v_room.id, p_gift_id);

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

-- ---------------------------------------------------------------- get_state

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
  perform public.enforce_rpc_limit('get_state', 120, 60, 600);

  select * into v_room from public.rooms where code = upper(btrim(p_code));
  if not found then
    raise exception 'Room not found';
  end if;

  select * into v_me
    from public.players
   where room_id = v_room.id and user_id = v_uid;

  if v_me.id is not null then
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
  end if;

  if v_me.id is not null and v_room.status in ('claiming', 'revealed') then
    select coalesce(jsonb_agg(jsonb_build_object(
             'id', g.id,
             'text', g.text,
             'is_mine', g.owner_player_id = v_me.id,
             'claimed', c.id is not null,
             'claimed_by_me', coalesce(c.player_id = v_me.id, false)
           ) order by g.id), '[]'::jsonb)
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
           ) order by g.id), '[]'::jsonb)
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
      'host_id', case when v_me.id is null then null else v_room.host_id end,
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

drop function if exists public.debug_headers();
