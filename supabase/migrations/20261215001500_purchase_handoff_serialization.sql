-- FK-COOP-001. Serialize handoff, plan edits, closing and cancellation on
-- the same purchase process. Recheck stage after waiting. Read missing
-- receipts only after obtaining the lock, so closing never races an undo.
-- Existing argument names, SECURITY DEFINER ownership and grants are retained.
begin;
create or replace function public.fk_set_purchase_delivery_plan(
 p_cooperation uuid,
 p_expected_delivery timestamptz,
 p_note text,
 p_pickup_place text,
 p_pickup_start timestamptz,
 p_pickup_end timestamptz
) returns void
language plpgsql security definer set search_path=''
as $$
declare uid uuid:=folkoop_private.actor(); st text;
begin
 if not exists(select 1 from public.fk_cooperations where id=p_cooperation and owner_id=uid and kind='purchase') then
  raise insufficient_privilege using message='OWNER_REQUIRED';
 end if;
 select stage into st from public.fk_purchase_process where cooperation_id=p_cooperation for update;
 if not found or st not in ('ordered','delivered','distributing') then raise exception 'INVALID_STAGE'; end if;
 if p_expected_delivery is not null and p_expected_delivery<now()-interval '1 day' then raise exception 'INVALID_DELIVERY_TIME'; end if;
 if p_pickup_end is not null and p_pickup_start is not null and p_pickup_end<p_pickup_start then raise exception 'INVALID_PICKUP_WINDOW'; end if;
 update public.fk_purchase_process
 set expected_delivery_at=p_expected_delivery,delivery_note=coalesce(p_note,''),
     pickup_place=coalesce(p_pickup_place,''),pickup_start=p_pickup_start,pickup_end=p_pickup_end,updated_at=now()
 where cooperation_id=p_cooperation;
end $$;

create or replace function public.fk_mark_purchase_delivered(p_cooperation uuid,p_note text) returns void
language plpgsql security definer set search_path=''
as $$
declare uid uuid:=folkoop_private.actor();
begin
 if not exists(select 1 from public.fk_cooperations where id=p_cooperation and owner_id=uid and kind='purchase') then
  raise insufficient_privilege using message='OWNER_REQUIRED';
 end if;
 perform 1 from public.fk_purchase_process where cooperation_id=p_cooperation and stage='ordered' for update;
 if not found then
  raise exception 'INVALID_STAGE';
 end if;
 update public.fk_purchase_process
 set stage='delivered',delivered_at=now(),
     delivery_note=case when length(btrim(coalesce(p_note,'')))>0 then btrim(p_note) else delivery_note end,
     updated_at=now()
 where cooperation_id=p_cooperation;
end $$;

create or replace function public.fk_mark_purchase_collected(
 p_cooperation uuid,p_collected boolean,p_note text
) returns void
language plpgsql security definer set search_path=''
as $$
declare uid uuid:=folkoop_private.actor(); st text;
begin
 if p_collected is null then raise exception 'INVALID_DECISION'; end if;
 if not folkoop_private.coop_member(p_cooperation) then raise insufficient_privilege using message='MEMBERSHIP_REQUIRED'; end if;
 select stage into st from public.fk_purchase_process where cooperation_id=p_cooperation for update;
 if not found or st not in ('delivered','distributing') then raise exception 'INVALID_STAGE'; end if;
 update public.fk_purchase_confirmations
 set collected_at=case when p_collected then now() else null end,
     collected_note=coalesce(p_note,''),updated_at=now()
 where cooperation_id=p_cooperation and user_id=uid and decision='confirmed';
 if not found then raise exception 'NOT_CONFIRMED'; end if;
 if p_collected and st='delivered' then
  update public.fk_purchase_process set stage='distributing',updated_at=now() where cooperation_id=p_cooperation;
 end if;
end $$;

create or replace function public.fk_finish_purchase(p_cooperation uuid,p_result_note text) returns void
language plpgsql security definer set search_path=''
as $$
declare uid uuid:=folkoop_private.actor(); missing integer;
begin
 if not exists(select 1 from public.fk_cooperations where id=p_cooperation and owner_id=uid and kind='purchase') then
  raise insufficient_privilege using message='OWNER_REQUIRED';
 end if;
 perform 1 from public.fk_purchase_process where cooperation_id=p_cooperation and stage in ('delivered','distributing') for update;
 if not found then
  raise exception 'INVALID_STAGE';
 end if;
 select count(*) into missing from public.fk_purchase_confirmations
 where cooperation_id=p_cooperation and decision='confirmed' and collected_at is null;
 if missing>0 and char_length(regexp_replace(coalesce(p_result_note,''),'^[[:space:]]+|[[:space:]]+$','','g'))<10 then
  raise exception 'RESULT_NOTE_REQUIRED';
 end if;
 update public.fk_purchase_process
 set stage='done',result_note=coalesce(p_result_note,''),finished_at=now(),updated_at=now()
 where cooperation_id=p_cooperation;
 update public.fk_cooperations set status='done',updated_at=now() where id=p_cooperation;
end $$;
commit;
