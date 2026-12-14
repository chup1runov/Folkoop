-- FK-WEB-010. Purchase process is private. List only IDs whose existing
-- listings are open for applications, without exposing stages or terms.
begin;
create function public.fk_open_purchase_ids() returns setof uuid
language sql stable security definer set search_path='' as $$
 select c.id from public.fk_cooperations c
 join public.fk_purchase_process p on p.cooperation_id=c.id
 where (select folkoop_private.is_pilot()) and c.kind='purchase' and c.status in ('open','active')
   and not folkoop_private.is_blocked(c.owner_id)
   and (p.stage='collecting' or (p.stage='offer_selected' and exists(
    select from public.fk_purchase_offer_choice ch
    join public.fk_purchase_offers o on o.cooperation_id=ch.cooperation_id and o.id=ch.offer_id
    where ch.cooperation_id=c.id and o.withdrawn_at is null
      and (o.valid_until is null or o.valid_until>=current_date)
      and not folkoop_private.is_blocked(o.provider_id)
      and (o.available_quantity is null or o.available_quantity>(
        select coalesce(sum(k.quantity),0) from public.fk_purchase_commitments k where k.cooperation_id=c.id
      ))
   )))
$$;
revoke all on function public.fk_open_purchase_ids() from public,anon,authenticated;
grant execute on function public.fk_open_purchase_ids() to authenticated;

-- One snapshot. This function sees rows as the current caller. No actor, search
-- history or interest argument, no peer IDs, pledge notes or delivery addresses.
create function public.fk_purchase_opportunities() returns jsonb
language sql stable security invoker set search_path='' as $$
 with open_lots as materialized (
  select c.id,c.title,c.location_text,c.unit,m.user_id
  from public.fk_open_purchase_ids() eligible(id)
  join public.fk_cooperations c on c.id=eligible.id
  left join public.fk_cooperation_members m on m.cooperation_id=c.id and m.user_id=(select auth.uid())
 ), personal as materialized (
  select r as item,c.id,c.location_text
  from jsonb_array_elements(public.fk_my_purchase_savings()) r
  join public.fk_cooperations c on c.id=(r->>'id')::uuid
  where r->>'basis' in ('pledged','confirmed','if_confirm')
    and c.status in ('open','active') and not folkoop_private.is_blocked(c.owner_id)
 ), entries as (
  select item||jsonb_build_object('place',location_text) as value from personal
  union all
  select jsonb_build_object('id',l.id,'title',l.title,'place',l.location_text,'basis','listing')
  from open_lots l where l.user_id is null or exists(
    select from public.fk_purchase_process p where p.cooperation_id=l.id and p.stage='collecting'
  )
  union all
  -- Joined without a personal quantity. Compare unit prices only.
  select jsonb_build_object('id',l.id,'title',l.title,'place',l.location_text,'unit',l.unit,
    'basis','group','volume',(select coalesce(sum(k.quantity),0) from public.fk_purchase_commitments k where k.cooperation_id=l.id),
    'currency',o.currency,'unit_price',o.unit_price,'price_tiers',o.price_tiers,
    'min_quantity',o.min_quantity,'available_quantity',o.available_quantity,'valid_until',o.valid_until)
  from open_lots l
  join public.fk_purchase_process p on p.cooperation_id=l.id and p.stage='offer_selected'
  join public.fk_purchase_offer_choice ch on ch.cooperation_id=l.id
  join public.fk_purchase_offers o on o.id=ch.offer_id and o.cooperation_id=l.id
  where l.user_id is not null and not exists(select from personal s where s.id=l.id)
 )
 select coalesce(jsonb_agg(value),'[]'::jsonb) from entries
$$;
revoke all on function public.fk_purchase_opportunities() from public,anon,authenticated;
grant execute on function public.fk_purchase_opportunities() to authenticated;
commit;
