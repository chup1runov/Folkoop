-- FK-WEB-007. The base price applies from the supplier's minimum. Each
-- additional threshold replaces it for every unit, excluding delivery.
begin;

create function folkoop_private.valid_purchase_price_tiers(
 tiers jsonb,minimum numeric,base numeric,capacity numeric
) returns boolean language plpgsql immutable set search_path='' as $$
declare item jsonb; q numeric; price numeric;
begin
 if jsonb_typeof(tiers) is distinct from 'array' then return false; end if;
 if jsonb_array_length(tiers)>8 then return false; end if;
 for item in select value from jsonb_array_elements(tiers) loop
  if jsonb_typeof(item->'min_quantity') is distinct from 'number'
   or jsonb_typeof(item->'unit_price') is distinct from 'number'
   or (item-'min_quantity'-'unit_price')<>'{}'::jsonb then return false; end if;
  q:=(item->>'min_quantity')::numeric;
  price:=(item->>'unit_price')::numeric;
  if q<=minimum or q>1000000000 or q<>round(q,3) or q>capacity
   or price<=0 or price>=base or price<>round(price,2) then return false; end if;
  minimum:=q;
  base:=price;
 end loop;
 return true;
end $$;

create function folkoop_private.purchase_rate(base numeric,tiers jsonb,volume numeric)
returns numeric language sql immutable strict set search_path='' as $$
 select coalesce(min((value->>'unit_price')::numeric),base)
 from jsonb_array_elements(tiers)
 where (value->>'min_quantity')::numeric<=volume
$$;
revoke all on function
 folkoop_private.valid_purchase_price_tiers(jsonb,numeric,numeric,numeric),
 folkoop_private.purchase_rate(numeric,jsonb,numeric)
 from public,anon,authenticated;

alter table public.fk_purchase_offers
 add column price_tiers jsonb not null default '[]'::jsonb,
 add constraint valid_price_tiers check(
  folkoop_private.valid_purchase_price_tiers(price_tiers,min_quantity,unit_price,available_quantity));

-- Use the archived schedule and confirmed volume only. Existing fixed-price
-- orders keep the recorded base price. No effective order price for a reset,
-- cancellation, supplier withdrawal or a proposed smaller group.
alter table public.fk_purchase_rounds add column price_tiers jsonb not null default '[]'::jsonb;
alter table public.fk_purchase_rounds add column effective_unit_price numeric(14,2)
 generated always as (
  case when reason='ordered' then folkoop_private.purchase_rate(unit_price,price_tiers,confirmed_quantity) end
 ) stored;

-- The v020 supplier rules and selection invalidation now share one upsert.
-- The old signature may save flat offers but cannot overwrite an existing
-- tiered offer. A deliberate removal requires [] on the tier-aware RPC.
create function folkoop_private.write_purchase_offer(
 p_cooperation uuid,
 p_unit_price numeric,
 p_currency text,
 p_min_quantity numeric,
 p_available_quantity numeric,
 p_delivery_mode text,
 p_delivery_fee numeric,
 p_lead_time_days integer,
 p_valid_until date,
 p_note text,
 p_price_tiers jsonb,
 p_expected_updated_at timestamptz
) returns uuid
language plpgsql security invoker set search_path=''
as $$
declare
 uid uuid:=folkoop_private.actor();
 oid uuid;
 owner uuid;
 st text;
 active_updated_at timestamptz;
begin
 select owner_id into owner from public.fk_cooperations
 where id=p_cooperation and kind='purchase' and status in ('open','active');
 if owner is null then raise insufficient_privilege using message='UNAVAILABLE'; end if;

 insert into public.fk_purchase_process(cooperation_id) values(p_cooperation) on conflict do nothing;
 select stage into st from public.fk_purchase_process where cooperation_id=p_cooperation for update;
 if st not in ('collecting','offer_selected') then raise exception 'FROZEN_PROCESS'; end if;

 if not exists(select 1 from public.fk_profiles where id=uid and listed) then
  raise insufficient_privilege using message='DISCOVERABLE_PROFILE_REQUIRED';
 end if;
 if folkoop_private.is_blocked(owner) then
  raise insufficient_privilege using message='UNAVAILABLE';
 end if;

 if p_unit_price is null or p_unit_price<=0 or p_unit_price>1000000000 then raise exception 'INVALID_PRICE'; end if;
 p_currency:=upper(btrim(coalesce(p_currency,'')));
 if p_currency !~ '^[A-Z]{3}$' then raise exception 'INVALID_CURRENCY'; end if;
 if p_min_quantity is null or p_min_quantity<=0 or p_min_quantity>1000000000 then raise exception 'INVALID_QUANTITY'; end if;
 if p_available_quantity is not null and (p_available_quantity<=0 or p_available_quantity>1000000000 or p_available_quantity<p_min_quantity) then
  raise exception 'INVALID_QUANTITY';
 end if;
 if p_delivery_mode not in ('pickup','delivery','both') then raise exception 'INVALID_DELIVERY'; end if;
 p_delivery_fee:=coalesce(p_delivery_fee,0);
 if p_delivery_fee<0 or p_delivery_fee>1000000000 then raise exception 'INVALID_PRICE'; end if;
 if p_delivery_mode='pickup' then p_delivery_fee:=0; end if;
 p_lead_time_days:=coalesce(p_lead_time_days,0);
 if p_lead_time_days<0 or p_lead_time_days>365 then raise exception 'INVALID_LEAD_TIME'; end if;
 if p_valid_until is not null and p_valid_until<current_date then raise exception 'EXPIRED_OFFER'; end if;

 if p_price_tiers is null then
  if exists(select from public.fk_purchase_offers where cooperation_id=p_cooperation
    and provider_id=uid and price_tiers<>'[]'::jsonb)
  then raise exception 'VERSION_CONFLICT'; end if;
  p_price_tiers:='[]'::jsonb;
 else
  -- The process lock also serializes withdrawals and the first insert.
  -- A null version means the supplier saw no active offer.
  select updated_at into active_updated_at from public.fk_purchase_offers
   where cooperation_id=p_cooperation and provider_id=uid and withdrawn_at is null;
  if p_expected_updated_at is distinct from active_updated_at then raise exception 'VERSION_CONFLICT'; end if;
  if p_unit_price<>round(p_unit_price,2) or p_delivery_fee<>round(p_delivery_fee,2)
     or p_min_quantity<>round(p_min_quantity,3) or p_available_quantity<>round(p_available_quantity,3)
     or not folkoop_private.valid_purchase_price_tiers(p_price_tiers,p_min_quantity,p_unit_price,p_available_quantity)
  then raise exception 'INVALID_PRICE_TIERS'; end if;
 end if;

 if (select count(*) from public.fk_purchase_offers where cooperation_id=p_cooperation and withdrawn_at is null)>=100
    and not exists(select 1 from public.fk_purchase_offers where cooperation_id=p_cooperation and provider_id=uid) then
  raise exception 'LIMIT_REACHED';
 end if;

 insert into public.fk_purchase_offers(
  cooperation_id,provider_id,unit_price,currency,min_quantity,available_quantity,
  delivery_mode,delivery_fee,lead_time_days,valid_until,note,price_tiers,withdrawn_at,updated_at
 ) values(
  p_cooperation,uid,p_unit_price,p_currency,p_min_quantity,p_available_quantity,
  p_delivery_mode,p_delivery_fee,p_lead_time_days,p_valid_until,coalesce(p_note,''),p_price_tiers,null,clock_timestamp()
 )
 on conflict(cooperation_id,provider_id) do update set
  price_tiers=excluded.price_tiers,
  unit_price=excluded.unit_price,
  currency=excluded.currency,
  min_quantity=excluded.min_quantity,
  available_quantity=excluded.available_quantity,
  delivery_mode=excluded.delivery_mode,
  delivery_fee=excluded.delivery_fee,
  lead_time_days=excluded.lead_time_days,
  valid_until=excluded.valid_until,
  note=excluded.note,
  withdrawn_at=null,
  updated_at=greatest(excluded.updated_at,fk_purchase_offers.updated_at+interval '1 microsecond')
 returning id into oid;

 -- Changing a selected offer invalidates the previous selection.
 if exists(select 1 from public.fk_purchase_offer_choice where cooperation_id=p_cooperation and offer_id=oid) then
  delete from public.fk_purchase_offer_choice where cooperation_id=p_cooperation and offer_id=oid;
  update public.fk_purchase_process set stage='collecting',updated_at=now() where cooperation_id=p_cooperation;
 end if;

 return oid;
end $$;

create or replace function public.fk_save_purchase_offer(
 p_cooperation uuid,p_unit_price numeric,p_currency text,p_min_quantity numeric,
 p_available_quantity numeric,p_delivery_mode text,p_delivery_fee numeric,
 p_lead_time_days integer,p_valid_until date,p_note text
) returns uuid language sql security definer set search_path='' as $$
 select folkoop_private.write_purchase_offer(
  p_cooperation,p_unit_price,p_currency,p_min_quantity,p_available_quantity,p_delivery_mode,
  p_delivery_fee,p_lead_time_days,p_valid_until,p_note,null,null)
$$;

create function public.fk_save_purchase_offer_tiers(
 p_cooperation uuid,p_unit_price numeric,p_currency text,p_min_quantity numeric,
 p_available_quantity numeric,p_delivery_mode text,p_delivery_fee numeric,
 p_lead_time_days integer,p_valid_until date,p_note text,p_price_tiers jsonb,
 p_expected_updated_at timestamptz default null
) returns uuid language plpgsql security definer set search_path='' as $$
begin
 if p_price_tiers is null then raise exception 'INVALID_PRICE_TIERS'; end if;
 return folkoop_private.write_purchase_offer(
  p_cooperation,p_unit_price,p_currency,p_min_quantity,p_available_quantity,p_delivery_mode,
  p_delivery_fee,p_lead_time_days,p_valid_until,p_note,p_price_tiers,p_expected_updated_at);
end $$;

revoke all on function
 folkoop_private.write_purchase_offer(uuid,numeric,text,numeric,numeric,text,numeric,integer,date,text,jsonb,timestamptz),
 public.fk_save_purchase_offer(uuid,numeric,text,numeric,numeric,text,numeric,integer,date,text),
 public.fk_save_purchase_offer_tiers(uuid,numeric,text,numeric,numeric,text,numeric,integer,date,text,jsonb,timestamptz)
 from public,anon,authenticated;
grant execute on function
 public.fk_save_purchase_offer(uuid,numeric,text,numeric,numeric,text,numeric,integer,date,text),
 public.fk_save_purchase_offer_tiers(uuid,numeric,text,numeric,numeric,text,numeric,integer,date,text,jsonb,timestamptz)
 to authenticated;

create or replace function folkoop_private.archive_purchase_round(cid uuid,why text)
returns void language plpgsql security definer set search_path='' as $$
begin
 insert into public.fk_purchase_rounds(
  cooperation_id,round_number,started_at,confirmation_deadline,reason,selection_reason,unit,unit_price,currency,delivery_fee,
  delivery_mode,min_quantity,available_quantity,valid_until,lead_time_days,round_size,confirmed_count,pending_count,declined_count,
  confirmed_quantity,pledged_quantity,price_tiers)
 select p.cooperation_id,p.round_number,p.round_started_at,p.confirmation_deadline,why,p.selection_reason,c.unit,
  o.unit_price,o.currency,o.delivery_fee,o.delivery_mode,o.min_quantity,o.available_quantity,o.valid_until,o.lead_time_days,
  a.n,a.yes,a.waiting,a.no,a.quantity,a.pledged,coalesce(o.price_tiers,'[]'::jsonb)
 from public.fk_purchase_process p
 join public.fk_cooperations c on c.id=p.cooperation_id
 left join public.fk_purchase_offer_choice ch on ch.cooperation_id=p.cooperation_id
 left join public.fk_purchase_offers o on o.id=ch.offer_id and o.cooperation_id=p.cooperation_id
 cross join lateral (
  select count(*) n,count(*) filter(where decision='confirmed') yes,
   count(*) filter(where decision='pending') waiting,count(*) filter(where decision='declined') no,
   coalesce(sum(quantity) filter(where decision='confirmed'),0) quantity,coalesce(sum(quantity),0) pledged
  from public.fk_purchase_confirmations where cooperation_id=cid and round_token=p.round_token
 ) a
 where p.cooperation_id=cid and p.stage='confirming';
 if not found then raise exception 'VERSION_CONFLICT'; end if;
end $$;

create or replace function folkoop_private.purchase_offer_activity_trigger() returns trigger
language plpgsql security definer set search_path=''
as $$
begin
 if tg_op='INSERT' then
  perform folkoop_private.record_cooperation_activity(
   new.cooperation_id,'offer_changed',new.provider_id,new.id,'new'
  );
  return new;
 end if;
 if new.unit_price is distinct from old.unit_price
    or new.price_tiers is distinct from old.price_tiers
    or new.min_quantity is distinct from old.min_quantity
    or new.available_quantity is distinct from old.available_quantity
    or new.delivery_mode is distinct from old.delivery_mode
    or new.delivery_fee is distinct from old.delivery_fee
    or new.valid_until is distinct from old.valid_until
    or new.withdrawn_at is distinct from old.withdrawn_at then
  perform folkoop_private.record_cooperation_activity(
   new.cooperation_id,'offer_changed',new.provider_id,new.id,
   case when new.withdrawn_at is null then 'updated' else 'withdrawn' end
  );
 end if;
 return new;
end $$;

create or replace function folkoop_private.purchase_confirmation_activity_trigger() returns trigger
language plpgsql security definer set search_path=''
as $$
begin
 -- Returning a reply to pending is an automatic recalculation, not an
 -- action taken by the affected participant.
 if new.decision is distinct from old.decision and new.decision<>'pending' then
  perform folkoop_private.record_cooperation_activity(
   new.cooperation_id,'confirmation_changed',new.user_id,new.user_id,new.decision
  );
 end if;
 if new.collected_at is distinct from old.collected_at then
  perform folkoop_private.record_cooperation_activity(
   new.cooperation_id,'collection_changed',new.user_id,new.user_id,
   case when new.collected_at is null then 'not_collected' else 'collected' end
  );
 end if;
 return new;
end $$;

create or replace function folkoop_private.lock_purchase_round(cid uuid,token uuid,must_own boolean)
returns public.fk_purchase_process language plpgsql security definer set search_path='' as $$
declare uid uuid:=folkoop_private.actor(); r public.fk_purchase_process;
begin
 if must_own and not exists(select 1 from public.fk_cooperations where id=cid and owner_id=uid and kind='purchase') then
  raise insufficient_privilege using message='OWNER_REQUIRED';
 end if;
 if not folkoop_private.coop_member(cid) then raise insufficient_privilege using message='MEMBERSHIP_REQUIRED'; end if;
 select * into r from public.fk_purchase_process where cooperation_id=cid for update;
 if not found or r.stage<>'confirming' or r.round_token is null or
    (token is null and r.round_number<>1) or (token is not null and token<>r.round_token) then
  raise exception 'VERSION_CONFLICT';
 end if;
 -- The pre-round signatures supply no token. A tiered purchase always
 -- needs a versioned decision, even in the first round.
 if token is null and exists(
  select from public.fk_purchase_offer_choice ch join public.fk_purchase_offers o on o.id=ch.offer_id
  where ch.cooperation_id=cid and o.price_tiers<>'[]'::jsonb
 ) then raise exception 'VERSION_CONFLICT'; end if;
 return r;
end $$;

create or replace function public.fk_reply_purchase_round(p_cooperation uuid,p_round uuid,p_confirm boolean,p_note text)
returns void language plpgsql security definer set search_path='' as $$
declare
 r public.fk_purchase_process; offer public.fk_purchase_offers;
 changed_quantity numeric; remaining numeric; renew boolean:=false; next_token uuid;
begin
 r:=folkoop_private.lock_purchase_round(p_cooperation,p_round,false);
 if r.confirmation_deadline<clock_timestamp() then raise exception 'VERSION_CONFLICT'; end if;
 select o.* into offer
 from public.fk_purchase_offer_choice ch join public.fk_purchase_offers o on o.id=ch.offer_id
 where ch.cooperation_id=p_cooperation and o.cooperation_id=p_cooperation;
 if p_confirm and (offer.id is null or offer.withdrawn_at is not null or offer.valid_until<current_date
    or folkoop_private.is_blocked(offer.provider_id)) then raise exception 'OFFER_REQUIRED'; end if;
 -- A changed yes/no can invalidate an order in either direction. A first
 -- answer cannot, because no order is possible while a reply is pending.
 if offer.price_tiers<>'[]'::jsonb then
  select quantity into changed_quantity from public.fk_purchase_confirmations
  where cooperation_id=p_cooperation and user_id=auth.uid() and round_token=r.round_token
   and decision=case when p_confirm then 'declined' else 'confirmed' end;
 end if;
 perform folkoop_private.fk_confirm_purchase_participation(p_cooperation,p_confirm,p_note);
 if changed_quantity is not null then
  -- Returning buyers can only improve the rate and delivery share.
  if not p_confirm then
   select coalesce(sum(quantity),0) into remaining from public.fk_purchase_confirmations
   where cooperation_id=p_cooperation and decision='confirmed' and round_token=r.round_token;
   renew:=remaining>0 and (offer.delivery_fee>0 or
    folkoop_private.purchase_rate(offer.unit_price,offer.price_tiers,remaining)>
    folkoop_private.purchase_rate(offer.unit_price,offer.price_tiers,remaining+changed_quantity));
  end if;
  next_token:=gen_random_uuid();
  update public.fk_purchase_process set round_token=next_token,updated_at=clock_timestamp()
   where cooperation_id=p_cooperation;
  -- Notes stay on their original rows. No message is copied into history.
  update public.fk_purchase_confirmations
  set round_token=next_token,
   decision=case when renew and decision='confirmed' then 'pending' else decision end,
   decided_at=case when renew and decision='confirmed' then null else decided_at end,
   updated_at=clock_timestamp()
  where cooperation_id=p_cooperation and round_token=r.round_token;
 end if;
end $$;

commit;
