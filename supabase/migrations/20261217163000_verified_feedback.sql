-- One optional structured review per confirmed task. Same visibility/export as the result.
alter table public.fk_project_tasks add column feedback_tag text
 check(feedback_tag in ('clear','helpful','reliable','clarify'));
create index fk_feedback_subject on public.fk_project_tasks(assignee_id,reviewed_by)
 where work_stage='verified';

create function folkoop_private.reset_feedback() returns trigger
language plpgsql set search_path='' as $$
begin
 if row(old.work_revision,old.assignee_id,old.reviewed_by,old.work_stage,old.result_note)
 is distinct from row(new.work_revision,new.assignee_id,new.reviewed_by,new.work_stage,new.result_note)
 then new.feedback_tag:=null;end if;
 return new;
end $$;
revoke all on function folkoop_private.reset_feedback() from public,anon,authenticated;
create trigger reset_feedback before update on public.fk_project_tasks
 for each row when (old.feedback_tag is not null) execute function folkoop_private.reset_feedback();

create function public.fk_review_result(p_task uuid,p_revision integer,p_previous text,p_tag text)
returns void language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); t public.fk_project_tasks;
begin
 if not folkoop_private.meeting_session_active() then raise insufficient_privilege;end if;
 select * into t from public.fk_project_tasks where id=p_task for update;
 if not found or t.work_stage<>'verified' or t.status<>'done' or t.reviewed_by is distinct from uid
  or t.assignee_id is null or t.assignee_id=uid or folkoop_private.is_blocked(t.assignee_id)
  or not folkoop_private.coop_member(t.cooperation_id)
  or not exists(select from public.fk_task_work_events where task_id=t.id and revision=t.work_revision and actor_id=uid and action='approve')
  or not exists(select from public.fk_task_work_events where task_id=t.id and revision=t.work_revision-1 and actor_id=t.assignee_id and action='submit')
 then raise insufficient_privilege;end if;
 if t.work_revision is distinct from p_revision or t.feedback_tag is distinct from p_previous then raise exception 'VERSION_CONFLICT';end if;
 if p_tag is not null and p_tag not in ('clear','helpful','reliable','clarify') then raise exception 'INVALID_INPUT';end if;
 update public.fk_project_tasks set feedback_tag=p_tag where id=t.id;
end $$;
revoke all on function public.fk_review_result(uuid,integer,text,text) from public,anon,authenticated;
grant execute on function public.fk_review_result(uuid,integer,text,text) to authenticated;

-- Invoker RLS confines all counts to shared, visible evidence. Latest non-withdrawn tag per reviewer.
create function public.fk_result_summary(p_person uuid)
returns jsonb language sql stable security invoker set search_path='' as $$
 with confirmed as (
 select t.* from public.fk_project_tasks t
 join public.fk_task_work_events a on a.task_id=t.id and a.revision=t.work_revision and a.action='approve' and a.actor_id=t.reviewed_by
 join public.fk_task_work_events s on s.task_id=t.id and s.revision=t.work_revision-1 and s.action='submit' and s.actor_id=t.assignee_id
 where t.assignee_id=p_person and t.reviewed_by<>p_person and t.status='done' and t.work_stage='verified'
 and not folkoop_private.is_blocked(p_person) and not folkoop_private.is_blocked(t.reviewed_by)
 ), latest as (
 select distinct on(reviewed_by) feedback_tag from confirmed where feedback_tag is not null
 order by reviewed_by,reviewed_at desc,id desc
 )
 select jsonb_build_object('results',(select count(*) from confirmed),'people',count(*),
 'clear',count(*) filter(where feedback_tag='clear'),'helpful',count(*) filter(where feedback_tag='helpful'),
 'reliable',count(*) filter(where feedback_tag='reliable'),'clarify',count(*) filter(where feedback_tag='clarify')) from latest
$$;
revoke all on function public.fk_result_summary(uuid) from public,anon,authenticated;
grant execute on function public.fk_result_summary(uuid) to authenticated;
notify pgrst,'reload schema';
