-- Selection is opt-in and cleared on unpublication. Refresh the public snapshot only on explicit save.
alter table folkoop_private.profile_pages add column medals integer[] not null default '{}';
create function folkoop_private.clear_medals() returns trigger language plpgsql set search_path='' as $$
begin if not new.published then new.medals:='{}'; end if;return new;end $$;
create trigger clear_unpublished_medals before update on folkoop_private.profile_pages for each row execute function folkoop_private.clear_medals();
revoke all on function folkoop_private.clear_medals() from public,anon,authenticated;

create function folkoop_private.medal_counts(u uuid) returns bigint[]
language sql stable security definer set search_path='' as $$
 with events as (
  select 'work' kind,t.id activity,t.reviewed_by helped,0::numeric discount
  from public.fk_project_tasks t
  join public.fk_task_work_events a on a.task_id=t.id and a.revision=t.work_revision and a.action='approve' and a.actor_id=t.reviewed_by
  join public.fk_task_work_events s on s.task_id=t.id and s.revision=t.work_revision-1 and s.action='submit' and s.actor_id=u
  where t.assignee_id=u and t.reviewed_by<>u and t.status='done' and t.work_stage='verified'
  union all
  select case when k.user_id=u then 'buy' else 'organize' end,c.id,
   nullif(k.user_id,u),case when k.user_id=u and r.currency='SEK' then greatest(0,round(k.quantity*(r.unit_price-r.effective_unit_price),2)) else 0 end
  from public.fk_purchase_confirmations k
  join public.fk_cooperations c on c.id=k.cooperation_id and c.kind='purchase' and c.status='done' and u in (c.owner_id,k.user_id)
  join public.fk_purchase_process p on p.cooperation_id=c.id and p.stage='done' and p.round_token=k.round_token
  left join public.fk_purchase_rounds r on r.cooperation_id=c.id and r.round_number=p.round_number and r.reason='ordered'
  where k.decision='confirmed' and k.collected_at is not null
  union all
  select 'lend',r.id,r.requester_id,0 from public.fk_room_requests r
  where r.resource_owner_id=u and r.requester_id<>u and r.booking_unit='piece' and r.received>0
   and r.state='agreed' and not r.owner_disputed and not r.requester_disputed and r.correction is null
   and exists(select from public.fk_resource_handoff_events e where e.request_id=r.id and e.booking_revision=r.revision and e.action='receive' and e.actor_id=r.requester_id)
 )
 select array[count(distinct activity) filter(where kind='buy'),count(distinct activity) filter(where kind='organize'),
 count(distinct activity) filter(where kind='lend'),count(distinct activity) filter(where kind='work'),
 count(distinct helped),coalesce(sum(discount)*100,0)::bigint] from events
$$;
create function folkoop_private.medal_level(i integer,n bigint) returns integer
language sql immutable set search_path='' as $$
 select width_bucket(n,case i when 3 then array[5,10,25,50]::bigint[] when 4 then array[10,25,50,100]::bigint[]
 when 5 then array[100000,250000,500000,1000000]::bigint[] else array[1,3,10,25]::bigint[] end)
$$;
revoke all on function folkoop_private.medal_counts(uuid),folkoop_private.medal_level(integer,bigint) from public,anon,authenticated;

create or replace function public.fk_my_public_page() returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=folkoop_private.actor(); result jsonb;
begin
 select jsonb_build_object('revision',p.revision,'published',p.published,'content',p.content,'visible',p.visible,'medals',p.medals)
 into result from folkoop_private.profile_pages p where p.id=uid;
 return coalesce(result,jsonb_build_object('revision',0,'published',false,'content','{}'::jsonb,'visible','[]'::jsonb,'medals','[]'::jsonb));
end $$;
create function public.fk_my_medals() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare u uuid:=folkoop_private.actor(); page jsonb;
begin
 if not folkoop_private.meeting_session_active() then raise insufficient_privilege;end if;
 page:=public.fk_my_public_page();
 return jsonb_build_object('counts',folkoop_private.medal_counts(u),'published',page->'published','revision',page->'revision','favorites',page->'medals');
end $$;
create function public.fk_save_medals(p_ids integer[],p_previous integer[],p_revision integer) returns void
language plpgsql security definer set search_path='' as $$
declare u uuid:=folkoop_private.actor(); nums bigint[]; old_ids integer[]; i integer;
begin
 if not folkoop_private.meeting_session_active() then raise insufficient_privilege;end if;
 if p_ids is null or cardinality(p_ids)>3 or cardinality(p_ids)<>(select count(distinct x) from unnest(p_ids) x)
 or array_ndims(p_ids)>1 or array_lower(p_ids,1)<>1 then raise exception 'INVALID_INPUT';end if;
 select medals into old_ids from folkoop_private.profile_pages where id=u and published and revision=p_revision for update;
 if not found or p_previous is distinct from old_ids then raise exception 'VERSION_CONFLICT';end if;
 nums:=folkoop_private.medal_counts(u);
 foreach i in array p_ids loop
  if i not between 0 and 5 or folkoop_private.medal_level(i,nums[i+1])<1 then raise exception 'INVALID_INPUT';end if;
 end loop;
 update folkoop_private.profile_pages set medals=p_ids where id=u;
 update public.fk_public_pages set content=content where id=u;
end $$;
create function folkoop_private.project_medals() returns trigger language plpgsql set search_path='' as $$
declare selected integer[]; nums bigint[]; badges jsonb;
begin
 new.content:=new.content-'medals';
 select medals into selected from folkoop_private.profile_pages where id=new.id and published;
 if coalesce(cardinality(selected),0)=0 then return new;end if;
 nums:=folkoop_private.medal_counts(new.id);
 select jsonb_agg(jsonb_build_object('id',i,'level',level) order by pos) into badges
 from (select i,pos,folkoop_private.medal_level(i,nums[i+1]) level from unnest(selected) with ordinality x(i,pos)) q where level>0;
 if badges is not null then new.content:=new.content||jsonb_build_object('medals',badges);end if;
 return new;
end $$;
create trigger project_medals before insert or update on public.fk_public_pages for each row execute function folkoop_private.project_medals();
revoke all on function folkoop_private.project_medals(),public.fk_my_medals(),public.fk_save_medals(integer[],integer[],integer) from public,anon,authenticated;
grant execute on function public.fk_my_medals(),public.fk_save_medals(integer[],integer[],integer) to authenticated;
notify pgrst,'reload schema';
