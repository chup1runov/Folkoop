-- Derive only from records already visible to this viewer under RLS.
create function public.fk_trust_card(p_person uuid) returns jsonb
language sql stable security invoker set search_path='' as $$
 with collected as (
  select c.id,r.currency,k.quantity,r.unit_price-r.effective_unit_price as discount
  from public.fk_cooperations c
  join public.fk_purchase_process p on p.cooperation_id=c.id and p.stage='done'
  join public.fk_purchase_confirmations k on k.cooperation_id=c.id and k.round_token=p.round_token
    and k.decision='confirmed' and k.collected_at is not null and k.user_id<>p_person
  left join public.fk_purchase_rounds r on r.cooperation_id=c.id and r.round_number=p.round_number and r.reason='ordered'
  where c.owner_id=p_person and c.kind='purchase' and c.status='done'
 ), savings as (
  select currency,round(sum(quantity*discount),2) amount from collected
  where currency is not null and discount>=0 group by currency
 ), returned as (
  select r.id,r.ends_at,r.issued,sum(e.quantity) units,
   sum(e.quantity) filter(where e.created_at<=r.ends_at) timely
  from public.fk_room_requests r
  join public.fk_resource_handoff_events e on e.request_id=r.id and e.booking_revision=r.revision
   and e.action='return' and e.actor_id=p_person
  where r.requester_id=p_person and r.resource_owner_id<>p_person and r.state='agreed'
   and r.booking_unit='piece' and r.issued>0 and r.return_confirmed=r.issued
   and not r.owner_disputed and not r.requester_disputed and r.correction is null
   and not exists(select from public.fk_resource_handoff_events h where h.request_id=r.id
    and h.booking_revision=r.revision and h.action='accept_correction')
  group by r.id,r.ends_at,r.issued having sum(e.quantity)=r.issued
 )
 select case when folkoop_private.meeting_session_active() and not folkoop_private.is_blocked(p_person)
 then jsonb_build_object('purchases',(select count(distinct id) from collected),
 'savings',(select coalesce(jsonb_object_agg(currency,amount),'{}'::jsonb) from savings),
 'returned',(select coalesce(sum(units),0) from returned),
 'timely',(select coalesce(sum(timely),0) from returned)) else '{}'::jsonb end
$$;
revoke all on function public.fk_trust_card(uuid) from public,anon,authenticated;
grant execute on function public.fk_trust_card(uuid) to authenticated;
notify pgrst,'reload schema';
