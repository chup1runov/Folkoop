-- Keep personal history and monthly totals in one viewer-scoped query.
create or replace function public.fk_my_benefits() returns jsonb
language sql stable security invoker set search_path='' as $$
 with me as (select auth.uid() u where folkoop_private.meeting_session_active()),
 events as (
  select a.created_at dt,t.title,case when t.assignee_id=u then 'help' else 'work' end kind,
   case when t.assignee_id=u then t.reviewed_by end helped,
   case when t.assignee_id=u then t.id end task,n.ore,null::text currency,null::numeric discount,
   case when t.assignee_id=u then t.reviewed_by else t.assignee_id end partner,t.id activity
  from me join public.fk_project_tasks t on u in (t.assignee_id,t.reviewed_by)
  join public.fk_task_work_events a on a.task_id=t.id and a.revision=t.work_revision and a.action='approve' and a.actor_id=t.reviewed_by
  join public.fk_task_work_events s on s.task_id=t.id and s.revision=t.work_revision-1 and s.action='submit' and s.actor_id=t.assignee_id
  left join public.fk_personal_receipts n on n.task_id=t.id and n.user_id=u and t.assignee_id=u
  where t.status='done' and t.work_stage='verified' and t.assignee_id<>t.reviewed_by
  union all
  select k.collected_at,c.title,case when k.user_id=u then 'buy' else 'organized' end,
   case when k.user_id<>u then k.user_id end,null,null,
   case when k.user_id=u then r.currency end,
   case when k.user_id=u then round(k.quantity*(r.unit_price-r.effective_unit_price),2) end,
   case when k.user_id=u then nullif(c.owner_id,u) else k.user_id end,c.id
  from me join public.fk_purchase_confirmations k on k.decision='confirmed' and k.collected_at is not null
  join public.fk_cooperations c on c.id=k.cooperation_id and c.kind='purchase' and c.status='done' and u in (c.owner_id,k.user_id)
  join public.fk_purchase_process p on p.cooperation_id=c.id and p.stage='done' and p.round_token=k.round_token
  left join public.fk_purchase_rounds r on r.cooperation_id=c.id and r.round_number=p.round_number and r.reason='ordered'
  union all
  select e.created_at,c.title,case when u=r.requester_id then 'borrow' else 'lend' end,
   case when u=r.resource_owner_id then r.requester_id end,null,null,null,null,
   case when u=r.requester_id then r.resource_owner_id else r.requester_id end,r.id
  from me join public.fk_room_requests r on u in (r.requester_id,r.resource_owner_id)
  join public.fk_cooperations c on c.id=r.resource_id
  join public.fk_resource_handoff_events e on e.request_id=r.id and e.booking_revision=r.revision and e.action='receive' and e.actor_id=r.requester_id
  where r.booking_unit='piece' and r.received>0 and r.state='agreed' and not r.owner_disputed and not r.requester_disputed and r.correction is null
 ), dated as (
  select *,to_char(dt at time zone 'Europe/Stockholm','YYYY-MM') month_key from events
 ), firsts as (
  select partner,min(month_key) first_month from dated
  where partner is not null and partner<>auth.uid() group by partner
 ), savings as (
  select month_key,currency,sum(discount) amount from dated
  where currency is not null and discount>=0 group by month_key,currency
 ), totals as (
  select currency,sum(amount) amount from savings group by currency
 ), monthly as (
  select d.month_key,count(distinct d.activity) filter(where d.partner is not null) deals,
   count(distinct d.helped) people,count(distinct f.partner) newcomers,
   coalesce((select jsonb_object_agg(currency,amount) from savings s where s.month_key=d.month_key),'{}'::jsonb) saved
  from dated d left join firsts f on f.partner=d.partner and f.first_month=d.month_key group by d.month_key
 )
 select jsonb_build_object('saved',coalesce((select jsonb_object_agg(currency,amount) from totals),'{}'::jsonb),
  'monthly',coalesce((select jsonb_object_agg(month_key,to_jsonb(monthly)-'month_key') from monthly),'{}'::jsonb),
  'earned',sum(ore),'people',count(distinct helped),'received',count(*) filter(where kind in ('buy','borrow','work')),
  'history',coalesce(jsonb_agg(jsonb_strip_nulls(to_jsonb(events)-'helped'-'partner'-'activity') order by dt desc,title,kind,task),'[]'::jsonb))
 from events
$$;
revoke all on function public.fk_my_benefits() from public,anon;
grant execute on function public.fk_my_benefits() to authenticated;
notify pgrst,'reload schema';
