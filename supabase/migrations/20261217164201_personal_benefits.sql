-- Private self-reported receipts. No payment processing or reputation effects.
create table public.fk_personal_receipts(
 user_id uuid not null references auth.users on delete cascade,
 task_id uuid not null references public.fk_project_tasks on delete cascade,
 ore bigint not null check(ore between 1 and 9999999999),
 updated_at timestamptz not null default now(),
 primary key(user_id,task_id)
);
alter table public.fk_personal_receipts enable row level security;
revoke all on public.fk_personal_receipts from public,anon,authenticated;
grant select on public.fk_personal_receipts to authenticated;
create policy personal_receipts_read on public.fk_personal_receipts for select to authenticated
 using(user_id=(select auth.uid()) and (select folkoop_private.meeting_session_active()));

create function public.fk_note_receipt(p_task uuid,p_ore bigint,p_previous bigint)
returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); old_amount bigint;
begin
 if u is null or not folkoop_private.meeting_session_active() then raise insufficient_privilege;end if;
 perform 1 from public.fk_project_tasks t
 join public.fk_task_work_events a on a.task_id=t.id and a.revision=t.work_revision and a.action='approve' and a.actor_id=t.reviewed_by
 join public.fk_task_work_events s on s.task_id=t.id and s.revision=t.work_revision-1 and s.action='submit' and s.actor_id=u
 where t.id=p_task and t.assignee_id=u and t.reviewed_by<>u and t.status='done' and t.work_stage='verified'
 and folkoop_private.coop_member(t.cooperation_id) for update of t;
 if not found then raise insufficient_privilege;end if;
 select ore into old_amount from public.fk_personal_receipts where user_id=u and task_id=p_task;
 if old_amount is distinct from p_previous then raise exception 'VERSION_CONFLICT';end if;
 if p_ore is null then
  delete from public.fk_personal_receipts where user_id=u and task_id=p_task;
 else
  insert into public.fk_personal_receipts(user_id,task_id,ore) values(u,p_task,p_ore)
  on conflict(user_id,task_id) do update set ore=excluded.ore,updated_at=now();
 end if;
end $$;

create function public.fk_my_benefits() returns jsonb
language sql stable security invoker set search_path='' as $$
 with me as (select auth.uid() u where folkoop_private.meeting_session_active()),
 events as (
  select a.created_at dt,t.title,case when t.assignee_id=u then 'help' else 'work' end kind,
   case when t.assignee_id=u then t.reviewed_by end helped,
   case when t.assignee_id=u then t.id end task,n.ore,null::text currency,null::numeric discount
  from me join public.fk_project_tasks t on u in (t.assignee_id,t.reviewed_by)
  join public.fk_task_work_events a on a.task_id=t.id and a.revision=t.work_revision and a.action='approve' and a.actor_id=t.reviewed_by
  join public.fk_task_work_events s on s.task_id=t.id and s.revision=t.work_revision-1 and s.action='submit' and s.actor_id=t.assignee_id
  left join public.fk_personal_receipts n on n.task_id=t.id and n.user_id=u and t.assignee_id=u
  where t.status='done' and t.work_stage='verified' and t.assignee_id<>t.reviewed_by
  union all
  select k.collected_at,c.title,case when k.user_id=u then 'buy' else 'organized' end,
   case when k.user_id<>u then k.user_id end,null,null,
   case when k.user_id=u then r.currency end,
   case when k.user_id=u then round(k.quantity*(r.unit_price-r.effective_unit_price),2) end
  from me join public.fk_purchase_confirmations k on k.decision='confirmed' and k.collected_at is not null
  join public.fk_cooperations c on c.id=k.cooperation_id and c.kind='purchase' and c.status='done' and u in (c.owner_id,k.user_id)
  join public.fk_purchase_process p on p.cooperation_id=c.id and p.stage='done' and p.round_token=k.round_token
  left join public.fk_purchase_rounds r on r.cooperation_id=c.id and r.round_number=p.round_number and r.reason='ordered'
  union all
  select e.created_at,c.title,case when u=r.requester_id then 'borrow' else 'lend' end,
   case when u=r.resource_owner_id then r.requester_id end,null,null,null,null
  from me join public.fk_room_requests r on u in (r.requester_id,r.resource_owner_id)
  join public.fk_cooperations c on c.id=r.resource_id
  join public.fk_resource_handoff_events e on e.request_id=r.id and e.booking_revision=r.revision and e.action='receive' and e.actor_id=r.requester_id
  where r.booking_unit='piece' and r.received>0 and r.state='agreed' and not r.owner_disputed and not r.requester_disputed and r.correction is null
 ), totals as (select currency,sum(discount) amount from events where currency is not null and discount>=0 group by currency)
 select jsonb_build_object('saved',coalesce((select jsonb_object_agg(currency,amount) from totals),'{}'::jsonb),
  'earned',sum(ore),'people',count(distinct helped),'received',count(*) filter(where kind in ('buy','borrow','work')),
  'history',coalesce(jsonb_agg(jsonb_strip_nulls(to_jsonb(events)-'helped') order by dt desc,title,kind,task),'[]'::jsonb))
 from events
$$;
revoke all on function public.fk_my_benefits(),public.fk_note_receipt(uuid,bigint,bigint) from public,anon,authenticated;
grant execute on function public.fk_my_benefits(),public.fk_note_receipt(uuid,bigint,bigint) to authenticated;
notify pgrst,'reload schema';
