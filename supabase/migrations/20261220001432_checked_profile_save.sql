-- Atomically compare the four editable fields. No revision column, client
-- timestamp or separate copy of personal data. Old clients retain their RPC.
create function public.fk_save_profile_checked(
 p_name text,p_skills text,p_about text,p_listed boolean,p_expected jsonb
) returns boolean language plpgsql security definer set search_path='' as $$
declare u uuid:=folkoop_private.actor();
begin
 if not folkoop_private.meeting_session_active() then raise insufficient_privilege; end if;
 if p_expected is null then
  insert into public.fk_profiles(id,name,skills,about,listed)
   values(u,btrim(p_name),p_skills,p_about,p_listed)
   on conflict(id) do nothing;
  if found then return true;end if;
 else
  update public.fk_profiles p set name=btrim(p_name),skills=p_skills,about=p_about,listed=p_listed
   where p.id=u and jsonb_build_object('name',p.name,'skills',p.skills,'about',p.about,'listed',p.listed)=p_expected;
  if found then return true;end if;
 end if;
 -- A lost response followed by the same save is safe to acknowledge.
 return exists(select from public.fk_profiles p where p.id=u
  and (p.name,p.skills,p.about,p.listed)=(btrim(p_name),p_skills,p_about,p_listed));
end $$;
revoke all on function public.fk_save_profile_checked(text,text,text,boolean,jsonb) from public,anon,authenticated;
grant execute on function public.fk_save_profile_checked(text,text,text,boolean,jsonb) to authenticated;
notify pgrst,'reload schema';
