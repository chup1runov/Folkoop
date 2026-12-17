-- At most six badges x four levels. Legacy devices only recorded high-water marks.
create table public.fk_cheer_history(
 user_id uuid primary key references public.fk_profiles(id) on delete cascade,
 seen integer[] not null check(cardinality(seen)=6),
 events jsonb not null default '[]' check(jsonb_array_length(events)<=24)
);
alter table public.fk_cheer_history enable row level security;
revoke all on public.fk_cheer_history from public,anon,authenticated;
grant select on public.fk_cheer_history to authenticated;
create policy own_cheers on public.fk_cheer_history for select to authenticated
 using(user_id=(select auth.uid()) and (select folkoop_private.meeting_session_active()));

create function public.fk_sync_cheers(p_legacy integer[] default null) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=folkoop_private.actor(); state jsonb; prior integer[]; current_levels integer[];
 history jsonb; fresh integer[]:='{}'; initial boolean; i integer; stamp timestamptz:=now();
begin
 if not folkoop_private.meeting_session_active() then raise insufficient_privilege;end if;
 -- Serialize first observation as well as later claims across devices.
 perform pg_advisory_xact_lock(hashtextextended('cheer:'||u::text,0));
 state:=public.fk_my_medals();
 select array_agg(folkoop_private.medal_level((n-1)::integer,v::bigint) order by n)
 into current_levels from jsonb_array_elements_text(state->'counts') with ordinality x(v,n);
 select seen,events into prior,history from public.fk_cheer_history where user_id=u for update;
 initial:=not found;
 if initial then
  history:='[]';
  prior:=current_levels;
  if array_ndims(p_legacy)=1 and array_lower(p_legacy,1)=1 and cardinality(p_legacy)=6
    and not exists(select from unnest(p_legacy) x where x is null or x not between 0 and 4)
  then prior:=p_legacy;end if;
 end if;
 for i in 1..6 loop
  if current_levels[i]>prior[i] then
   prior[i]:=current_levels[i];
   fresh:=array_append(fresh,i-1);
   history:=jsonb_build_array(jsonb_build_object('id',i-1,'level',current_levels[i],'at',stamp))||history;
  end if;
 end loop;
 if initial or cardinality(fresh)>0 then
  insert into public.fk_cheer_history(user_id,seen,events) values(u,prior,history)
   on conflict(user_id) do update set seen=excluded.seen,events=excluded.events;
 end if;
 return state||jsonb_build_object('fresh',fresh,'cheers',history);
end $$;
revoke all on function public.fk_sync_cheers(integer[]) from public,anon,authenticated;
grant execute on function public.fk_sync_cheers(integer[]) to authenticated;
notify pgrst,'reload schema';
