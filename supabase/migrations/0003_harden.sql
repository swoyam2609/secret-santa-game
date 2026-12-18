-- Hardening pass:
-- 1. Move the RLS membership helper out of the PostgREST-exposed schema so it
--    cannot be called as an RPC endpoint.
-- 2. Stop returning the player roster (and host id) to non-members.

create schema if not exists private;
revoke all on schema private from anon, authenticated;
grant usage on schema private to authenticated;

create or replace function private.is_room_member(p_room_id uuid)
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

revoke execute on function private.is_room_member(uuid) from public, anon;
grant execute on function private.is_room_member(uuid) to authenticated;

drop policy if exists rooms_member_read on public.rooms;
create policy rooms_member_read on public.rooms
  for select to authenticated using (private.is_room_member(id));

drop policy if exists players_member_read on public.players;
create policy players_member_read on public.players
  for select to authenticated using (private.is_room_member(room_id));

drop policy if exists claims_member_read on public.claims;
create policy claims_member_read on public.claims
  for select to authenticated using (private.is_room_member(room_id));

drop function if exists public.is_room_member(uuid);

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

  -- The roster is only for members; non-members just need room metadata.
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
