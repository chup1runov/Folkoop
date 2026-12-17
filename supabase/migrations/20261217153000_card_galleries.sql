-- Store ordered extras under the same row policy and revision as the cover.
alter table public.fk_photos add column extras text[] not null default '{}'
 check(cardinality(extras)<=4 and (slot<>'profile' or cardinality(extras)=0)),
 add column photo_count integer generated always as (1+cardinality(extras)) stored;

create function public.fk_edit_gallery(p_slot text,p_target uuid,p_revision uuid,p_jpeg text,p_action text,p_index integer)
returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=folkoop_private.actor(); prev public.fk_photos; rev uuid; allowed boolean:=false; pics text[]; n int; i int:=p_index+1;
begin
 if p_target is null or p_slot is null or p_slot not in ('profile','cover','outcome','task') then raise exception 'INVALID_INPUT';end if;
 perform pg_advisory_xact_lock(hashtextextended('photo:'||uid::text,0));
 if p_slot='profile' then
  perform from public.fk_profiles where id=uid and id=p_target for update;
  allowed:=found;
 elsif p_slot='task' then
  perform from public.fk_project_tasks t join public.fk_cooperations c on c.id=t.cooperation_id
   where t.id=p_target and t.assignee_id=uid and folkoop_private.coop_member(c.id)
    and t.work_stage in ('working','changes') and c.status in ('open','active') for update of t;
  allowed:=found;
 else
  perform from public.fk_cooperations where id=p_target and owner_id=uid and
   ((p_slot='cover' and status in ('open','active') and kind in ('purchase','offer','project','resource','need'))
    or (p_slot='outcome' and status='done' and kind='project')) for update;
  allowed:=found;
 end if;
 select * into prev from public.fk_photos where slot=p_slot and target=p_target for update;
 if prev.author_id is not null and prev.author_id<>uid then raise exception 'PHOTO_FORBIDDEN';end if;
 if prev.revision is distinct from p_revision then raise exception 'PHOTO_CONFLICT';end if;
 pics:=case when prev.revision is null then array[]::text[] else array[prev.jpeg]||prev.extras end;
 n:=cardinality(pics);
 if i is null or i<1 or i>greatest(n,1) or p_action is null then raise exception 'INVALID_INPUT';end if;
 if p_action='remove' then
  if n=0 then raise exception 'PHOTO_CONFLICT';end if;
  if n=1 then
   delete from public.fk_photos where slot=p_slot and target=p_target;
   return prev.revision;
  end if;
  pics:=pics[1:i-1]||pics[i+1:n];
 else
  if not allowed then raise exception 'PHOTO_FORBIDDEN';end if;
  if p_action='main' and n>0 then
   pics:=array[pics[i]]||pics[1:i-1]||pics[i+1:n];
  elsif p_action in ('add','replace') then
   if p_jpeg is null or octet_length(p_jpeg)>61440 or folkoop_private.photo_frame(p_jpeg) is not true then raise exception 'INVALID_PHOTO';end if;
   if p_action='add' or n=0 then
    -- Leave headroom for ordinary activity. Deletions and replacements remain available.
    if pg_database_size(current_database())>=450000000 then raise exception 'PHOTO_LIMIT';end if;
    if n>=5 or (p_slot='profile' and n>0) or
     (select coalesce(sum(photo_count),0) from public.fk_photos where author_id=uid)>=80 then raise exception 'PHOTO_LIMIT';end if;
    pics:=array_append(pics,p_jpeg);
   else pics[i]:=p_jpeg;end if;
  else raise exception 'INVALID_INPUT';end if;
 end if;
 insert into public.fk_photos(slot,target,author_id,profile_id,cooperation_id,task_id,jpeg,extras)
 values(p_slot,p_target,uid,case when p_slot='profile' then uid end,case when p_slot in ('cover','outcome') then p_target end,
 case when p_slot='task' then p_target end,pics[1],pics[2:5])
 on conflict(slot,target) do update set jpeg=excluded.jpeg,extras=excluded.extras,revision=excluded.revision
 returning revision into rev;
 return rev;
end $$;
revoke all on function public.fk_edit_gallery(text,uuid,uuid,text,text,integer) from public,anon,authenticated;
grant execute on function public.fk_edit_gallery(text,uuid,uuid,text,text,integer) to authenticated;

create or replace function public.fk_save_photo(p_slot text,p_target uuid,p_revision uuid,p_jpeg text)
returns uuid language sql security invoker set search_path='' as $$
 select public.fk_edit_gallery(p_slot,p_target,p_revision,p_jpeg,case when p_jpeg is null then 'remove' else 'replace' end,0)
$$;
notify pgrst,'reload schema';
