-- FK-WEB-006. Local migration candidate, no external order or payment.
-- Preserve aggregate terms before v020 clears answers. Never retain names,
-- participant identifiers, private notes or delivery addresses in history.
begin;
alter table public.fk_purchase_process
 add column selection_reason text check(selection_reason in ('total','timing','volume','pickup')),
 add column proposal_token uuid not null default gen_random_uuid(),
 add column round_number integer not null default 0 check(round_number>=0),
 add column round_token uuid,
 add column round_started_at timestamptz,
 add column round_size integer not null default 0 check(round_size>=0),
 add column round_subset boolean not null default false;
alter table public.fk_purchase_confirmations add column round_token uuid;

-- Existing live decisions belong to a single observed round. Do not invent
-- earlier deleted answers or reconstruct a start timestamp from a deadline.
update public.fk_purchase_process p
set round_number=1,round_token=gen_random_uuid(),
 round_size=(select count(*) from public.fk_purchase_confirmations c where c.cooperation_id=p.cooperation_id)
where stage in ('confirming','ordered','delivered','distributing','done')
 or exists(select 1 from public.fk_purchase_confirmations c where c.cooperation_id=p.cooperation_id);
update public.fk_purchase_confirmations c set round_token=p.round_token
 from public.fk_purchase_process p where p.cooperation_id=c.cooperation_id;

create table public.fk_purchase_rounds(
 cooperation_id uuid not null references public.fk_cooperations(id) on delete cascade,
 round_number integer not null check(round_number>0),
 started_at timestamptz,confirmation_deadline timestamptz,closed_at timestamptz not null default clock_timestamp(),
 reason text not null check(reason in ('reset','reopened','withdrawn','cancelled','ordered')),
 selection_reason text,unit text not null,unit_price numeric(14,2),currency text,delivery_fee numeric(14,2),delivery_mode text,
 min_quantity numeric(14,3),available_quantity numeric(14,3),valid_until date,lead_time_days integer,
 round_size integer not null,confirmed_count integer not null,pending_count integer not null,declined_count integer not null,
 confirmed_quantity numeric not null,pledged_quantity numeric not null,
 primary key(cooperation_id,round_number),
 check(round_size=confirmed_count+pending_count+declined_count)
);
alter table public.fk_purchase_rounds enable row level security;
revoke all on public.fk_purchase_rounds from public,anon,authenticated;
grant select on public.fk_purchase_rounds to authenticated;
create policy purchase_round_read on public.fk_purchase_rounds for select to authenticated
 using(folkoop_private.coop_member(cooperation_id));

create function folkoop_private.archive_purchase_round(cid uuid,why text)
returns void language plpgsql security definer set search_path='' as $$
begin
 insert into public.fk_purchase_rounds(
  cooperation_id,round_number,started_at,confirmation_deadline,reason,selection_reason,unit,unit_price,currency,delivery_fee,
  delivery_mode,min_quantity,available_quantity,valid_until,lead_time_days,round_size,confirmed_count,pending_count,declined_count,
  confirmed_quantity,pledged_quantity)
 select p.cooperation_id,p.round_number,p.round_started_at,p.confirmation_deadline,why,p.selection_reason,c.unit,
  o.unit_price,o.currency,o.delivery_fee,o.delivery_mode,o.min_quantity,o.available_quantity,o.valid_until,o.lead_time_days,
  a.n,a.yes,a.waiting,a.no,a.quantity,a.pledged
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

-- Existing v020 begin, order and cancellation transitions share this boundary.
create function folkoop_private.purchase_round_transition() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 new.proposal_token:=gen_random_uuid();
 if new.stage in ('collecting','offer_selected') then new.selection_reason:=null; end if;
 if new.stage='confirming' and old.stage='offer_selected' then
  new.round_number:=old.round_number+1;
  new.round_started_at:=clock_timestamp();
  new.round_token:=gen_random_uuid();
  new.round_subset:=false;
  update public.fk_purchase_confirmations set round_token=new.round_token
    where cooperation_id=new.cooperation_id;
  get diagnostics new.round_size = row_count;
  if new.round_size=0 then raise exception 'COMMITMENTS_REQUIRED'; end if;
 elsif old.stage='confirming' and new.stage in ('ordered','cancelled') then
  perform folkoop_private.archive_purchase_round(old.cooperation_id,new.stage);
 elsif old.stage='confirming' and new.stage in ('collecting','offer_selected') then
  new.round_token:=null;new.round_size:=0;new.round_subset:=false;new.round_started_at:=null;
 end if;
 return new;
end $$;
create trigger purchase_round_transition before update of stage on public.fk_purchase_process
 for each row execute function folkoop_private.purchase_round_transition();

-- v020 withdrawal removes the choice before deleting the live responses.
-- Capture the terms before touching either record. Serialise offer edits with
-- final confirmation, even when the supplier began editing before the start.
create function folkoop_private.purchase_round_offer_guard() returns trigger
language plpgsql security definer set search_path='' as $$
declare st text;
begin
 select stage into st from public.fk_purchase_process where cooperation_id=new.cooperation_id for update;
 if tg_op='UPDATE' and old.withdrawn_at is null and new.withdrawn_at is not null then
  if st='confirming' and exists(select 1 from public.fk_purchase_offer_choice
    where cooperation_id=new.cooperation_id and offer_id=old.id) then
   perform folkoop_private.archive_purchase_round(new.cooperation_id,'withdrawn');
  end if;
 elsif st not in ('collecting','offer_selected') then raise exception 'FROZEN_PROCESS';
 end if;
 return new;
end $$;
create trigger purchase_round_offer_guard before insert or update on public.fk_purchase_offers
 for each row execute function folkoop_private.purchase_round_offer_guard();

-- Prevent editing the unit, target or subject underneath existing responses.
create function folkoop_private.purchase_round_terms_guard() returns trigger
language plpgsql security definer set search_path='' as $$
declare cid uuid; st text;
begin
 if tg_table_name='fk_cooperations' then
  if old.kind<>'purchase' or (old.title,old.unit,old.target_quantity,old.location_text,old.description)
   is not distinct from (new.title,new.unit,new.target_quantity,new.location_text,new.description) then return new; end if;
  cid:=old.id;
 elsif tg_op='DELETE' then
  cid:=old.cooperation_id;
  if not exists(select 1 from public.fk_cooperations where id=cid)
     or not exists(select 1 from auth.users where id=old.user_id) then return old; end if;
 else cid:=new.cooperation_id;
 end if;
 -- Metadata edits already hold the cooperation row. Avoid waiting on a
 -- process whose transition may itself need that row to update the status.
 if tg_table_name='fk_cooperations' then
  begin
   select stage into st from public.fk_purchase_process where cooperation_id=cid for update nowait;
  exception when lock_not_available then raise exception 'VERSION_CONFLICT';
  end;
 else
  select stage into st from public.fk_purchase_process where cooperation_id=cid for update;
 end if;
 if st not in ('collecting','offer_selected') then raise exception 'FROZEN_PROCESS'; end if;
 if tg_op='DELETE' and tg_table_name='fk_cooperation_members' and st is not null then
  -- A first pledge might have committed during the membership delete wait.
  if exists(select from public.fk_purchase_commitments where cooperation_id=cid and user_id=old.user_id)
  then raise exception 'VERSION_CONFLICT'; end if;
 end if;
 if st is not null then
  update public.fk_purchase_process set proposal_token=gen_random_uuid() where cooperation_id=cid;
 end if;
 if tg_op='DELETE' then return old; end if;
 if tg_table_name='fk_purchase_commitments' then
  if not exists(select 1 from public.fk_cooperation_members where cooperation_id=cid and user_id=new.user_id)
  then raise insufficient_privilege using message='MEMBERSHIP_REQUIRED'; end if;
 end if;
 return new;
end $$;
create trigger purchase_round_metadata before update of title,description,unit,target_quantity,location_text on public.fk_cooperations
 for each row execute function folkoop_private.purchase_round_terms_guard();
create trigger purchase_round_membership before insert or delete on public.fk_cooperation_members
 for each row execute function folkoop_private.purchase_round_terms_guard();
create trigger purchase_round_commitment before insert or update or delete on public.fk_purchase_commitments
 for each row execute function folkoop_private.purchase_round_terms_guard();

-- Keep the existing, tested lifecycle implementations private. All callers
-- serialize on the same row. Only a first round may accept an unversioned
-- v020 call. A stale tab must never apply a response to a later proposal.
alter function public.fk_confirm_purchase_participation(uuid,boolean,text) set schema folkoop_private;
alter function public.fk_reset_purchase_confirmation(uuid) set schema folkoop_private;
alter function public.fk_mark_purchase_ordered(uuid,text,timestamptz,text,text,timestamptz,timestamptz) set schema folkoop_private;

create function folkoop_private.lock_purchase_round(cid uuid,token uuid,must_own boolean)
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
 return r;
end $$;
-- Guard a new full proposal even if a different tab changed the pledges,
-- reselected the same supplier, or completed a start/reset cycle.
create function public.fk_begin_purchase_round(p_cooperation uuid,p_proposal uuid,p_offer uuid,p_deadline timestamptz,p_reason text default null)
returns void language plpgsql security definer set search_path='' as $$
declare uid uuid:=folkoop_private.actor(); r public.fk_purchase_process;
begin
 if not exists(select from public.fk_cooperations where id=p_cooperation and kind='purchase' and owner_id=uid)
 then raise insufficient_privilege using message='OWNER_REQUIRED'; end if;
 select * into r from public.fk_purchase_process where cooperation_id=p_cooperation for update;
 if not found or r.stage<>'offer_selected' or r.proposal_token is distinct from p_proposal or not exists(
  select from public.fk_purchase_offer_choice ch join public.fk_purchase_offers o on o.id=ch.offer_id
  where ch.cooperation_id=p_cooperation and ch.offer_id=p_offer and not folkoop_private.is_blocked(o.provider_id)
 ) then raise exception 'VERSION_CONFLICT'; end if;
 perform public.fk_start_purchase_confirmation(p_cooperation,p_deadline);
 update public.fk_purchase_process set selection_reason=p_reason where cooperation_id=p_cooperation;
end $$;

create function public.fk_reply_purchase_round(p_cooperation uuid,p_round uuid,p_confirm boolean,p_note text)
returns void language plpgsql security definer set search_path='' as $$
declare r public.fk_purchase_process;
begin
 r:=folkoop_private.lock_purchase_round(p_cooperation,p_round,false);
 if r.confirmation_deadline<clock_timestamp() then raise exception 'VERSION_CONFLICT'; end if;
 if p_confirm and not exists(
  select 1 from public.fk_purchase_offer_choice ch join public.fk_purchase_offers o on o.id=ch.offer_id
  where ch.cooperation_id=p_cooperation and o.cooperation_id=p_cooperation and o.withdrawn_at is null
    and (o.valid_until is null or o.valid_until>=current_date) and not folkoop_private.is_blocked(o.provider_id)
 ) then raise exception 'OFFER_REQUIRED'; end if;
 perform folkoop_private.fk_confirm_purchase_participation(p_cooperation,p_confirm,p_note);
end $$;

create function public.fk_order_purchase_round(p_cooperation uuid,p_round uuid,p_reference text,
 p_expected_delivery timestamptz,p_note text,p_pickup_place text,p_pickup_start timestamptz,p_pickup_end timestamptz)
returns void language plpgsql security definer set search_path='' as $$
declare r public.fk_purchase_process;
begin
 r:=folkoop_private.lock_purchase_round(p_cooperation,p_round,true);
 if r.round_size=0 or r.round_size<>(select count(*) from public.fk_purchase_confirmations a
    join public.fk_purchase_commitments c using(cooperation_id,user_id)
    join public.fk_cooperation_members m using(cooperation_id,user_id)
    where a.cooperation_id=p_cooperation and a.round_token=r.round_token and a.quantity=c.quantity)
 then raise exception 'VERSION_CONFLICT'; end if;
 if exists(select 1 from public.fk_purchase_offer_choice ch join public.fk_purchase_offers o on o.id=ch.offer_id
     where ch.cooperation_id=p_cooperation and folkoop_private.is_blocked(o.provider_id))
 then raise exception 'OFFER_REQUIRED'; end if;
 perform folkoop_private.fk_mark_purchase_ordered(p_cooperation,p_reference,p_expected_delivery,p_note,p_pickup_place,p_pickup_start,p_pickup_end);
end $$;

create function public.fk_reset_purchase_round(p_cooperation uuid,p_round uuid)
returns void language plpgsql security definer set search_path='' as $$
begin
 perform folkoop_private.lock_purchase_round(p_cooperation,p_round,true);
 perform folkoop_private.archive_purchase_round(p_cooperation,'reset');
 perform folkoop_private.fk_reset_purchase_confirmation(p_cooperation);
end $$;

-- A new proposal, never an order. Only the previously affirmative subset
-- gets a new pending row. Every original pledge stays independently editable
-- after a subsequent full reset. No former notes are transferred.
create function public.fk_reopen_purchase_round(p_cooperation uuid,p_round uuid,p_deadline timestamptz,p_reason text default null)
returns void language plpgsql security definer set search_path='' as $$
declare r public.fk_purchase_process; group_ids uuid[]; qty numeric; pending integer; n integer;
begin
 if p_round is null then raise exception 'VERSION_CONFLICT'; end if;
 r:=folkoop_private.lock_purchase_round(p_cooperation,p_round,true);
 if r.confirmation_deadline is null or r.confirmation_deadline>=clock_timestamp() then raise exception 'CONFIRMATION_STILL_OPEN'; end if;
 if p_deadline is null or p_deadline<=clock_timestamp() or p_deadline>now()+interval '90 days' then raise exception 'INVALID_DEADLINE'; end if;
 select array_agg(a.user_id) filter(where decision='confirmed'),
        sum(a.quantity) filter(where decision='confirmed'),count(*) filter(where decision='pending'),count(*)
 into group_ids,qty,pending,n from public.fk_purchase_confirmations a
 join public.fk_purchase_commitments c using(cooperation_id,user_id)
 join public.fk_cooperation_members m using(cooperation_id,user_id)
 where a.cooperation_id=p_cooperation and a.round_token=r.round_token and a.quantity=c.quantity;
 if n<>r.round_size or pending=0 or qty is null then raise exception 'VERSION_CONFLICT'; end if;
 if not exists(
  select 1 from public.fk_purchase_offer_choice ch join public.fk_purchase_offers o on o.id=ch.offer_id
  where ch.cooperation_id=p_cooperation and o.cooperation_id=p_cooperation and o.withdrawn_at is null
   and (o.valid_until is null or o.valid_until>=current_date) and not folkoop_private.is_blocked(o.provider_id) and qty>=o.min_quantity
   and (o.available_quantity is null or qty<=o.available_quantity)
 ) then raise exception 'OFFER_REQUIRED'; end if;
 perform folkoop_private.archive_purchase_round(p_cooperation,'reopened');
 perform folkoop_private.fk_reset_purchase_confirmation(p_cooperation);
 perform public.fk_start_purchase_confirmation(p_cooperation,p_deadline);
 delete from public.fk_purchase_confirmations
  where cooperation_id=p_cooperation and not (user_id=any(group_ids));
 update public.fk_purchase_process set round_subset=true,round_size=cardinality(group_ids),selection_reason=p_reason
  where cooperation_id=p_cooperation;
end $$;

-- Match stage as well as the round for cancellation: a proposal may already
-- have become an external order while a confirmation dialog was open.
alter function public.fk_cancel_purchase_process(uuid,text) set schema folkoop_private;
create function public.fk_cancel_purchase_round(p_cooperation uuid,p_round uuid,p_number integer,p_stage text,p_reason text)
returns void language plpgsql security definer set search_path='' as $$
declare uid uuid:=folkoop_private.actor(); r public.fk_purchase_process;
begin
 if not exists(select 1 from public.fk_cooperations where id=p_cooperation and owner_id=uid and kind='purchase')
 then raise insufficient_privilege using message='OWNER_REQUIRED'; end if;
 select * into r from public.fk_purchase_process where cooperation_id=p_cooperation for update;
 if not found then raise exception 'VERSION_CONFLICT'; end if;
 if p_stage is null and p_round is null and p_number is null then
  if r.round_number>1 or (r.round_number=1 and r.round_token is null) then raise exception 'VERSION_CONFLICT'; end if;
 elsif r.round_number is distinct from p_number or r.stage is distinct from p_stage or r.round_token is distinct from p_round then
  raise exception 'VERSION_CONFLICT';
 end if;
 perform folkoop_private.fk_cancel_purchase_process(p_cooperation,p_reason);
end $$;
create function public.fk_cancel_purchase_process(p_cooperation uuid,p_reason text)
returns void language sql security invoker set search_path='' as $$
 select public.fk_cancel_purchase_round(p_cooperation,null,null,null,p_reason)
$$;

-- Legacy signatures remain callable against a first round. They cannot
-- dispatch ambiguous commands when a different round has replaced it.
create function public.fk_confirm_purchase_participation(p_cooperation uuid,p_confirm boolean,p_note text)
returns void language sql security invoker set search_path='' as $$
 select public.fk_reply_purchase_round(p_cooperation,null,p_confirm,p_note)
$$;
create function public.fk_reset_purchase_confirmation(p_cooperation uuid)
returns void language sql security invoker set search_path='' as $$
 select public.fk_reset_purchase_round(p_cooperation,null)
$$;
create function public.fk_mark_purchase_ordered(p_cooperation uuid,p_reference text,
 p_expected_delivery timestamptz,p_note text,p_pickup_place text,p_pickup_start timestamptz,p_pickup_end timestamptz)
returns void language sql security invoker set search_path='' as $$
 select public.fk_order_purchase_round(p_cooperation,null,p_reference,p_expected_delivery,p_note,p_pickup_place,p_pickup_start,p_pickup_end)
$$;

revoke all on function
 folkoop_private.fk_cancel_purchase_process(uuid,text),
 folkoop_private.fk_confirm_purchase_participation(uuid,boolean,text),
 folkoop_private.fk_reset_purchase_confirmation(uuid),
 folkoop_private.fk_mark_purchase_ordered(uuid,text,timestamptz,text,text,timestamptz,timestamptz),
 folkoop_private.lock_purchase_round(uuid,uuid,boolean),
 folkoop_private.archive_purchase_round(uuid,text),
 folkoop_private.purchase_round_transition(),
 folkoop_private.purchase_round_terms_guard(),
 folkoop_private.purchase_round_offer_guard()
 from public,anon,authenticated;

do $$ declare fn regprocedure;begin
 for fn in select oid::regprocedure from pg_catalog.pg_proc where pronamespace='public'::regnamespace
  and proname in ('fk_begin_purchase_round','fk_cancel_purchase_process','fk_cancel_purchase_round','fk_reply_purchase_round','fk_order_purchase_round','fk_reset_purchase_round','fk_reopen_purchase_round',
    'fk_confirm_purchase_participation','fk_reset_purchase_confirmation','fk_mark_purchase_ordered') loop
  execute format('revoke all on function %s from public,anon,authenticated',fn);
  execute format('grant execute on function %s to authenticated',fn);
 end loop;
end $$;
commit;
