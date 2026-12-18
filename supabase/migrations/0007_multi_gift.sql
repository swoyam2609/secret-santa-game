-- Each player now gives one gift per wishlist idea (gifts_per_person), so a
-- player can hold several claims. Gifts stay unique; recipients may repeat.

alter table public.claims
  drop constraint if exists claims_room_id_player_id_key;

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
  v_my_count int;
  v_total int;
  v_needed int;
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

  select count(*) into v_my_count
    from public.claims where player_id = v_me.id;
  if v_my_count >= v_room.gifts_per_person then
    raise exception 'You already gave all % gifts', v_room.gifts_per_person;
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

  insert into public.claims (room_id, gift_id, player_id, recipient_player_id)
  values (v_room.id, p_gift_id, v_me.id, v_recipient.id);

  insert into public.claim_events (room_id, gift_id)
  values (v_room.id, p_gift_id);

  update public.rooms set last_active_at = now() where id = v_room.id;

  select count(*) into v_total from public.claims where room_id = v_room.id;
  select count(*) * v_room.gifts_per_person into v_needed
    from public.players where room_id = v_room.id;

  if v_total >= v_needed then
    update public.rooms
       set status = 'revealed', last_active_at = now()
     where id = v_room.id;
  end if;

  return jsonb_build_object(
    'status', (select status from public.rooms where id = v_room.id),
    'given', v_my_count + 1,
    'total', v_room.gifts_per_person
  );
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
             'claimed_count', (
               select count(*) from public.claims c where c.player_id = p.id
             ),
             'claimed', (
               select count(*) from public.claims c where c.player_id = p.id
             ) >= v_room.gifts_per_person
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
             'claimer_id', c.player_id,
             'recipient', rp.name,
             'recipient_id', c.recipient_player_id
           ) order by g.id), '[]'::jsonb)
      into v_reveal
      from public.gifts g
      join public.players op on op.id = g.owner_player_id
      left join public.claims c on c.gift_id = g.id
      left join public.players cp on cp.id = c.player_id
      left join public.players rp on rp.id = c.recipient_player_id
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
      'claimed_count', (
        select count(*) from public.claims c where c.player_id = v_me.id
      ),
      'claims', coalesce((
        select jsonb_agg(jsonb_build_object(
          'gift_id', g.id,
          'gift', g.text,
          'recipient_id', rp.id,
          'recipient', rp.name
        ) order by c.created_at)
        from public.claims c
        join public.gifts g on g.id = c.gift_id
        join public.players rp on rp.id = c.recipient_player_id
        where c.player_id = v_me.id
      ), '[]'::jsonb)
    ) end,
    'players', v_players,
    'pool', v_pool,
    'reveal', v_reveal
  );
end;
$$;
