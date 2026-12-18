-- Greedy claiming can strand the last player: if every gift still unclaimed
-- belongs to someone who still owes gifts, no legal move exists. Reveal what
-- has been given instead of leaving the room stuck on "claiming".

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
  elsif exists (
    select 1
      from public.players p
     where p.room_id = v_room.id
       and (select count(*) from public.claims c where c.player_id = p.id)
           < v_room.gifts_per_person
       and not exists (
         select 1
           from public.gifts g
           left join public.claims c2 on c2.gift_id = g.id
          where g.room_id = v_room.id
            and c2.id is null
            and g.owner_player_id <> p.id
       )
  ) then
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
