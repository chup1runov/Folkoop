-- Existing text links have no consent. Rotating or deleting a token removes consent.
begin;
create table folkoop_links.purchase_consent(
 token uuid primary key references folkoop_links.action_links(token) on delete cascade on update cascade,
 offer_id uuid not null references public.fk_purchase_offers(id) on delete cascade,
 round_number integer not null,
 terms jsonb not null
);
alter table folkoop_links.purchase_consent enable row level security;
revoke all on folkoop_links.purchase_consent from public,anon,authenticated;
-- A token rotation must not copy permission to the replacement link.
create function folkoop_links.clear_consent() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 delete from folkoop_links.purchase_consent where token=old.token;
 return new;
end $$;
revoke all on function folkoop_links.clear_consent() from public,anon,authenticated;
create trigger clear_purchase_consent before update of token on folkoop_links.action_links
 for each row when (old.token is distinct from new.token) execute function folkoop_links.clear_consent();

-- Only fields explicitly previewed by the owner. Never include contact, notes,
-- collection address, participant identifiers, offer IDs or order history.
create view folkoop_links.purchase_snapshot as
 select c.id,p.round_number,o.id as offer_id,
 jsonb_build_object('unit',c.unit,'stage',p.stage,'unit_price',o.unit_price,
  'currency',o.currency,'min_quantity',o.min_quantity,'available_quantity',o.available_quantity,
  'delivery_mode',o.delivery_mode,'delivery_fee',o.delivery_fee,'price_tiers',o.price_tiers,
  'valid_until',o.valid_until,'confirmation_deadline',case when p.stage='confirming'
    then to_char(p.confirmation_deadline at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS"Z"') end) as terms,
 case when p.stage='offer_selected' then
  (select coalesce(sum(k.quantity),0) from public.fk_purchase_commitments k where k.cooperation_id=c.id)
 else (select coalesce(sum(k.quantity),0) from public.fk_purchase_confirmations k
  where k.cooperation_id=c.id and k.round_token=p.round_token and k.decision='confirmed') end as volume
 from public.fk_cooperations c
 join public.fk_purchase_process p on p.cooperation_id=c.id
 join public.fk_purchase_offer_choice ch on ch.cooperation_id=c.id
 join public.fk_purchase_offers o on o.cooperation_id=c.id and o.id=ch.offer_id
 where c.kind='purchase' and c.status in ('open','active')
 and (p.stage='offer_selected' or (p.stage='confirming' and p.confirmation_deadline>now()
   and p.round_size=(select count(*) from public.fk_purchase_confirmations k
    where k.cooperation_id=c.id and k.round_token=p.round_token)))
 and o.withdrawn_at is null and (o.valid_until is null or o.valid_until>=(now() at time zone 'UTC')::date);
revoke all on folkoop_links.purchase_snapshot from public,anon,authenticated;

create function public.fk_share_purchase(p_id uuid,p_expected uuid,p_headline text,p_invitation text,p_preview jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=folkoop_private.actor(); s folkoop_links.purchase_snapshot; result jsonb; preview jsonb;
begin
 perform 1 from public.fk_cooperations where id=p_id and owner_id=uid and kind='purchase' for update;
 if not found then raise exception 'FORBIDDEN'; end if;
 select * into s from folkoop_links.purchase_snapshot where id=p_id;
 if not found then raise exception 'UNAVAILABLE'; end if;
 preview:=s.terms||jsonb_build_object('volume',s.volume);
 if p_preview is null then return preview; end if;
 if preview is distinct from p_preview then raise exception 'STALE'; end if;
 result:=public.fk_manage_action(p_id,'publish',p_expected,p_headline,p_invitation);
 insert into folkoop_links.purchase_consent values((result->>'token')::uuid,s.offer_id,s.round_number,s.terms);
 return result;
end $$;
revoke all on function public.fk_share_purchase(uuid,uuid,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.fk_share_purchase(uuid,uuid,text,text,jsonb) to authenticated;

-- The barrier filters by the same transaction capability as action_links before
-- any caller predicate. The underlying snapshot and consent rows stay private.
create view folkoop_links.visible_price with (security_barrier=true) as
 select a.token,case when s.id is null then null else s.terms||jsonb_build_object('volume',s.volume) end as live
 from folkoop_links.action_links a join folkoop_links.purchase_consent pc on pc.token=a.token
 left join folkoop_links.purchase_snapshot s on s.id=a.cooperation and s.offer_id=pc.offer_id
  and s.round_number=pc.round_number and s.terms=pc.terms
 where a.token=nullif(current_setting('folkoop.action_token',true),'')::uuid;
revoke all on folkoop_links.visible_price from public,anon,authenticated;
grant select on folkoop_links.visible_price to anon,authenticated;
create or replace function public.fk_read_action(p_token uuid) returns jsonb
language plpgsql security invoker set search_path='' as $$
begin
 perform set_config('folkoop.action_token',p_token::text,true);
 return (select jsonb_build_object('id',a.cooperation,'kind',a.kind,'headline',a.headline,'invitation',a.invitation)
  ||case when v.token is null then '{}'::jsonb else jsonb_build_object('live',v.live) end
  from folkoop_links.action_links a left join folkoop_links.visible_price v on v.token=a.token where a.token=p_token);
end $$;
commit;
