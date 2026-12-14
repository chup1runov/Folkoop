-- FK-WEB-009. One consistent, read-only snapshot for the current participant.
-- No counters, user parameters, participant list, notes, addresses or receipts.
begin;
create function public.fk_my_purchase_savings() returns jsonb
language sql stable security invoker set search_path='' as $$
 with mine as (
  select c.id,c.title,c.unit,p.stage,p.round_number,p.round_token,p.round_size,p.confirmation_deadline,
         o.unit_price,o.currency,o.min_quantity,o.available_quantity,o.price_tiers,
         o.delivery_mode,o.delivery_fee,o.valid_until
  from public.fk_cooperation_members m
  join public.fk_cooperations c on c.id=m.cooperation_id
  join public.fk_purchase_process p on p.cooperation_id=c.id
  join public.fk_purchase_offer_choice ch on ch.cooperation_id=c.id
  join public.fk_purchase_offers o on o.id=ch.offer_id and o.cooperation_id=c.id
  where m.user_id=(select auth.uid()) and c.kind='purchase' and o.withdrawn_at is null
    and c.status in ('open','active','done') and p.stage<>'cancelled'
    and not exists(select from public.fk_blocks b where b.user_id=m.user_id and b.target_id=c.owner_id)
 ), active as (
  -- Pledges are useful only before a roster has been locked.
  select m.*,a.quantity,a.volume,null::numeric as potential,'pledged' as basis
  from mine m cross join lateral (
   select sum(k.quantity) as volume,max(k.quantity) filter(where k.user_id=(select auth.uid())) as quantity
   from public.fk_purchase_commitments k where k.cooperation_id=m.id
  ) a where m.stage='offer_selected' and a.quantity>0
  union all
  -- In a live round include the viewer's pending quantity conditionally.
  -- Other pending replies only determine whether another tier is reachable.
  select m.*,a.quantity,a.volume,a.potential,case when a.waiting then 'if_confirm' else 'confirmed' end
  from mine m cross join lateral (
   select count(*) as n,
    count(*) filter(where k.decision='pending') as pending,
    bool_or(k.decision='pending' and k.user_id=(select auth.uid())) as waiting,
    max(k.quantity) filter(where k.user_id=(select auth.uid()) and k.decision<>'declined') as quantity,
    sum(k.quantity) filter(where k.decision='confirmed' or
      (k.decision='pending' and k.user_id=(select auth.uid()))) as volume,
    sum(k.quantity) filter(where k.decision<>'declined') as potential
   from public.fk_purchase_confirmations k where k.cooperation_id=m.id and k.round_token=m.round_token
  ) a where m.stage='confirming' and a.n=m.round_size and a.quantity>0
      and (a.pending=0 or m.confirmation_deadline>=now())
 ), entries as (
  select jsonb_build_object('id',id,'title',title,'unit',unit,'currency',currency,
    'basis',basis,'quantity',quantity,'volume',volume,'potential',potential,
    'deadline',case when potential>volume or basis='if_confirm' then confirmation_deadline end,
    'unit_price',unit_price,'min_quantity',min_quantity,'available_quantity',available_quantity,
    'price_tiers',price_tiers,'delivery_mode',delivery_mode,'delivery_fee',delivery_fee,
    'valid_until',valid_until) as item
  from active where (valid_until is null or valid_until>=current_date)
    and (available_quantity is null or volume<=available_quantity)
  union all
  -- A closed project can have missing collections. Use the same round's
  -- ordered terms and this participant's own confirmation, never a later rate.
  select jsonb_build_object('id',m.id,'title',m.title,'unit',r.unit,'currency',r.currency,
    'basis',case when k.collected_at is not null then 'received' else 'ordered' end,
    'quantity',k.quantity,'volume',r.confirmed_quantity,
    'unit_price',r.unit_price,'rate',r.effective_unit_price)
  from mine m
  join public.fk_purchase_rounds r on r.cooperation_id=m.id and r.round_number=m.round_number and r.reason='ordered'
  join public.fk_purchase_confirmations k on k.cooperation_id=m.id and k.round_token=m.round_token
   and k.user_id=(select auth.uid()) and k.decision='confirmed'
  where m.stage in ('ordered','delivered','distributing','done')
    and (m.stage<>'done' or k.collected_at is not null)
    and r.confirmed_quantity>=k.quantity and r.effective_unit_price>0
 )
 select coalesce(jsonb_agg(item),'[]'::jsonb) from entries
$$;
revoke all on function public.fk_my_purchase_savings() from public,anon,authenticated;
grant execute on function public.fk_my_purchase_savings() to authenticated;
commit;
