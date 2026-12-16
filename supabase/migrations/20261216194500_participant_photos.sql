-- Small network-only images. No public object URLs, original files or EXIF fields.
create table public.fk_photos(
 slot text not null check(slot in ('profile','cover','outcome','task')),
 target uuid not null,
 author_id uuid not null references auth.users(id) on delete cascade,
 profile_id uuid references public.fk_profiles(id) on delete cascade,
 cooperation_id uuid references public.fk_cooperations(id) on delete cascade,
 task_id uuid references public.fk_project_tasks(id) on delete cascade,
 revision uuid not null default gen_random_uuid(),
 jpeg text not null check(octet_length(jpeg) between 4 and 61440),
 primary key(slot,target),
 check(num_nonnulls(profile_id,cooperation_id,task_id)=1 and
  case when slot='profile' then profile_id is not distinct from target
       when slot='task' then task_id is not distinct from target
       else cooperation_id is not distinct from target end)
);
create index fk_photos_author on public.fk_photos(author_id);
alter table public.fk_photos enable row level security;
revoke all on public.fk_photos from public,anon,authenticated;
grant select on public.fk_photos to authenticated;
create policy fk_photo_parent on public.fk_photos for select to authenticated using(
 (select folkoop_private.is_pilot()) and
 (author_id=(select auth.uid()) or (not folkoop_private.is_blocked(author_id) and (
   exists(select from public.fk_profiles p where p.id=profile_id and p.listed)
   or exists(select from public.fk_cooperations c where c.id=fk_photos.cooperation_id and c.owner_id=author_id
      and (slot='cover' or c.status='done'))
   or exists(select from public.fk_project_tasks t where t.id=task_id and t.assignee_id=author_id
      and t.work_stage in ('submitted','verified'))
 )))
);

-- Accept only conventional baseline JPEG frames, no EXIF, comments, or application payloads.
create function folkoop_private.photo_frame(s text) returns boolean language plpgsql immutable
 set search_path='' as $$
declare b bytea; n int; pos int:=2; marker int; size int; frame boolean:=false;
begin
 if length(s)>61440 or s !~ '^[A-Za-z0-9+/]+={0,2}$' then return false; end if;
 b:=decode(s,'base64'); n:=length(b);
 if n<64 or substring(b from 1 for 2)<>decode('ffd8','hex') or substring(b from n-1)<>decode('ffd9','hex') then return false; end if;
 while pos+4<n loop
  if get_byte(b,pos)<>255 then return false; end if;
  marker:=get_byte(b,pos+1);
  size:=256*get_byte(b,pos+2)+get_byte(b,pos+3);
  if size<2 or pos+size+2>=n then return false; end if;
  if marker=192 then
   if frame or size<11 or get_byte(b,pos+4)<>8 or
      256*get_byte(b,pos+5)+get_byte(b,pos+6) not between 1 and 1280 or
      256*get_byte(b,pos+7)+get_byte(b,pos+8) not between 1 and 1280 then return false; end if;
   frame:=true;
  elsif marker=218 then
   return frame and size>=8 and position(decode('ffd9','hex') in b)=n-1;
  elsif marker not in (196,219,221) and not (marker=224 and size=16 and substring(b from pos+5 for 5)=decode('4a46494600','hex')) then
   return false;
  end if;
  pos:=pos+2+size;
 end loop;
 return false;
exception when data_exception then return false;
end $$;
revoke all on function folkoop_private.photo_frame(text) from public,anon,authenticated;

create function public.fk_save_photo(p_slot text,p_target uuid,p_revision uuid,p_jpeg text)
returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=folkoop_private.actor(); prev public.fk_photos; rev uuid; allowed boolean:=false;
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
 if p_jpeg is null then
  if prev.author_id is distinct from uid or prev.revision is distinct from p_revision then raise exception 'PHOTO_CONFLICT'; end if;
  delete from public.fk_photos where slot=p_slot and target=p_target;
  return prev.revision;
 end if;
 if not allowed or (prev.author_id is not null and prev.author_id<>uid) then raise exception 'PHOTO_FORBIDDEN';end if;
 if prev.revision is distinct from p_revision then raise exception 'PHOTO_CONFLICT'; end if;
 if not folkoop_private.photo_frame(p_jpeg) then raise exception 'INVALID_PHOTO';end if;
 if prev.revision is null and (select count(*) from public.fk_photos where author_id=uid)>=80 then raise exception 'PHOTO_LIMIT';end if;
 insert into public.fk_photos(slot,target,author_id,profile_id,cooperation_id,task_id,jpeg)
 values(p_slot,p_target,uid,case when p_slot='profile' then uid end,case when p_slot in ('cover','outcome') then p_target end,
 case when p_slot='task' then p_target end,p_jpeg)
 on conflict(slot,target) do update set jpeg=excluded.jpeg,revision=excluded.revision
 returning revision into rev;
 return rev;
end $$;
revoke all on function public.fk_save_photo(text,uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.fk_save_photo(text,uuid,uuid,text) to authenticated;

create function folkoop_private.clear_assignee_photo() returns trigger language plpgsql security definer set search_path='' as $$
begin
 delete from public.fk_photos where task_id=new.id;
 return new;
end $$;
revoke all on function folkoop_private.clear_assignee_photo() from public,anon,authenticated;
create trigger clear_assignee_photo after update of assignee_id on public.fk_project_tasks
 for each row when (old.assignee_id is distinct from new.assignee_id) execute function folkoop_private.clear_assignee_photo();
