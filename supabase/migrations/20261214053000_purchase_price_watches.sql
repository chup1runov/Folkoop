-- FK-WEB-008. A private, one-shot in-app notification per member and selected lot.
-- No background sender. A historical hit is neither a quote nor an acceptance.
begin;
create table public.fk_purchase_price_watches(
 cooperation_id uuid not null references public.fk_purchase_offer_choice(cooperation_id) on delete cascade,
 user_id uuid not null,
 offer_id uuid not null references public.fk_purchase_offers(id) on delete cascade,
 offer_updated_at timestamptz not null,
 watch_id uuid not null default gen_random_uuid(),
 target numeric(14,2) not null check(target>0 and target<=1000000000),
 currency text not null,
 unit text not null,
 created_at timestamptz not null default clock_timestamp(),
 hit_at timestamptz,
 hit_price numeric(14,2),
 primary key(cooperation_id,user_id),
 foreign key(cooperation_id,user_id) references public.fk_cooperation_members(cooperation_id,user_id) on delete cascade,
 check((hit_at is null and hit_price is null) or
       (hit_at is not null and hit_price is not null and hit_price>0 and hit_price<=target))
);
create index purchase_watches_user on public.fk_purchase_price_watches(user_id,cooperation_id);
alter table public.fk_purchase_price_watches enable row level security;
revoke all on public.fk_purchase_price_watches from public,anon,authenticated;
grant select on public.fk_purchase_price_watches to authenticated;
create policy price_watch_own on public.fk_purchase_price_watches for select to authenticated
 using (user_id=(select auth.uid()) and folkoop_private.coop_member(cooperation_id)
  and exists(select from public.fk_purchase_offers o
             where o.id=offer_id and o.withdrawn_at is null and o.updated_at=offer_updated_at));

-- Called with the process row locked. One confirmation can satisfy many different
-- targets. Do not copy private notes or the identities of the buyers who replied.
create function folkoop_private.match_purchase_price(cid uuid)
returns void language plpgsql security invoker set search_path='' as $$
declare
 o public.fk_purchase_offers; quantity_total numeric; price numeric; token uuid; lot_unit text;
begin
 if not exists(select from public.fk_purchase_price_watches where cooperation_id=cid and hit_at is null) then return; end if;
 select p.round_token,c.unit into token,lot_unit
 from public.fk_purchase_process p join public.fk_cooperations c on c.id=p.cooperation_id
 where c.id=cid and c.status in ('open','active') and p.stage='confirming';
 if token is null then return; end if;
 select a.* into o from public.fk_purchase_offer_choice ch
 join public.fk_purchase_offers a on a.id=ch.offer_id and a.cooperation_id=ch.cooperation_id
 where ch.cooperation_id=cid and a.withdrawn_at is null and (a.valid_until is null or a.valid_until>=current_date);
 if not found then return; end if;
 select coalesce(sum(quantity),0) into quantity_total from public.fk_purchase_confirmations
 where cooperation_id=cid and decision='confirmed' and round_token=token;
 if quantity_total<o.min_quantity or quantity_total>o.available_quantity then return; end if;
 price:=folkoop_private.purchase_rate(o.unit_price,o.price_tiers,quantity_total);
 update public.fk_purchase_price_watches w set hit_at=clock_timestamp(),hit_price=price
 where w.cooperation_id=cid and w.offer_id=o.id and w.offer_updated_at=o.updated_at
  and w.hit_at is null and w.target>=price and w.currency=o.currency and w.unit=lot_unit
  and not exists(select from public.fk_blocks b where
    (b.user_id=w.user_id and b.target_id=o.provider_id) or
    (b.user_id=o.provider_id and b.target_id=w.user_id));
end $$;

create function folkoop_private.purchase_watch_reply() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.decision='confirmed' and old.decision is distinct from new.decision then
  perform folkoop_private.match_purchase_price(new.cooperation_id);
 end if;
 return new;
end $$;
create trigger purchase_watch_reply after update of decision on public.fk_purchase_confirmations
 for each row execute function folkoop_private.purchase_watch_reply();

-- A replaced selection or a change of unit cannot inherit the prior subscription.
create function folkoop_private.expire_purchase_watch() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if tg_table_name='fk_purchase_offer_choice' then
  delete from public.fk_purchase_price_watches where cooperation_id=new.cooperation_id and offer_id<>new.offer_id;
 else
  delete from public.fk_purchase_price_watches where cooperation_id=new.id and unit is distinct from new.unit;
 end if;
 return new;
end $$;
create trigger purchase_watch_choice after update of offer_id on public.fk_purchase_offer_choice
 for each row execute function folkoop_private.expire_purchase_watch();
create trigger purchase_watch_unit after update of unit on public.fk_cooperations
 for each row when (old.unit is distinct from new.unit) execute function folkoop_private.expire_purchase_watch();

-- NULL target explicitly cancels the caller's own subscription. A stale editor
-- cannot clear a newer target. A repeated save does not re-arm a delivered hit.
create function public.fk_set_purchase_price_watch(
 p_cooperation uuid,p_offer uuid,p_offer_updated_at timestamptz,p_unit text,p_target numeric,p_expected_watch uuid
) returns void language plpgsql security definer set search_path='' as $$
declare uid uuid:=folkoop_private.actor(); o public.fk_purchase_offers;
 w public.fk_purchase_price_watches; st text; lot_unit text;
begin
 if not folkoop_private.coop_member(p_cooperation) then raise insufficient_privilege using message='MEMBERSHIP_REQUIRED'; end if;
 select stage into st from public.fk_purchase_process where cooperation_id=p_cooperation for update;
 select * into w from public.fk_purchase_price_watches where cooperation_id=p_cooperation and user_id=uid;
 if w.watch_id is distinct from p_expected_watch then raise exception 'VERSION_CONFLICT'; end if;
 if p_target is null then
  delete from public.fk_purchase_price_watches where cooperation_id=p_cooperation and user_id=uid;
  return;
 end if;
 select c.unit into lot_unit from public.fk_cooperations c where c.id=p_cooperation and c.kind='purchase' and c.status in ('open','active');
 select a.* into o from public.fk_purchase_offer_choice ch
 join public.fk_purchase_offers a on a.id=ch.offer_id and a.cooperation_id=ch.cooperation_id
 where ch.cooperation_id=p_cooperation and a.id=p_offer;
 if st is null or st not in ('offer_selected','confirming') or lot_unit is null or lot_unit is distinct from p_unit
  or o.id is null or o.updated_at is distinct from p_offer_updated_at or o.withdrawn_at is not null or o.valid_until<current_date
  or folkoop_private.is_blocked(o.provider_id) then raise exception 'VERSION_CONFLICT'; end if;
 if p_target<=0 or p_target>1000000000 or p_target<>round(p_target,2)
  or p_target<folkoop_private.purchase_rate(o.unit_price,o.price_tiers,coalesce(o.available_quantity,1000000000))
  then raise exception 'INVALID_INPUT'; end if;
 if w.watch_id is not null and w.target=p_target then return; end if;
 insert into public.fk_purchase_price_watches(cooperation_id,user_id,offer_id,offer_updated_at,target,currency,unit)
 values(p_cooperation,uid,o.id,o.updated_at,p_target,o.currency,lot_unit)
 on conflict (cooperation_id,user_id) do update set target=excluded.target,
  watch_id=excluded.watch_id,created_at=excluded.created_at,hit_at=null,hit_price=null,
  offer_id=excluded.offer_id,offer_updated_at=excluded.offer_updated_at,currency=excluded.currency,unit=excluded.unit;
 perform folkoop_private.match_purchase_price(p_cooperation);
end $$;
revoke execute on function folkoop_private.match_purchase_price(uuid),
 folkoop_private.expire_purchase_watch(),folkoop_private.purchase_watch_reply(),
 public.fk_set_purchase_price_watch(uuid,uuid,timestamptz,text,numeric,uuid) from public,anon,authenticated;
grant execute on function public.fk_set_purchase_price_watch(uuid,uuid,timestamptz,text,numeric,uuid) to authenticated;
commit;
