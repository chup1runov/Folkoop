-- Two independent accounts and an outdated editor. Synthetic, rolled back.
begin;
insert into auth.users(id) values ('f1111111-1111-4111-8111-111111111111'),('f2222222-2222-4222-8222-222222222222');
insert into auth.sessions(id,user_id) select id,id from auth.users where id::text like 'f%';
insert into folkoop_private.pilots(user_id) select id from auth.users where id::text like 'f%';
set local role authenticated;
select set_config('request.jwt.claim.sub','f1111111-1111-4111-8111-111111111111',true);
select set_config('request.jwt.claims','{"sub":"f1111111-1111-4111-8111-111111111111","session_id":"f1111111-1111-4111-8111-111111111111"}',true);
do $$
declare old jsonb:='{"name":"Original","about":"","skills":"","listed":false}';
begin
 if has_function_privilege('anon','public.fk_save_profile_checked(text,text,text,boolean,jsonb)','execute') then raise exception 'anonymous';end if;
 if not public.fk_save_profile_checked(' Original ','','',false,null) then raise exception 'initial';end if;
 if public.fk_save_profile_checked('Overwritten','','',false,null) then raise exception 'lost insert';end if;
 if not public.fk_save_profile_checked('Original','','',true,old) then raise exception 'change visibility';end if;
 if public.fk_save_profile_checked('Other version','','',false,old) then raise exception 'stale visibility';end if;
 if not public.fk_save_profile_checked('Original','','',true,old) then raise exception 'retry after lost response';end if;
 perform public.fk_save_profile('Older client','','',false);
 if public.fk_save_profile_checked('Stale','','',true,old) then raise exception 'conflicting name';end if;
end $$;
select set_config('request.jwt.claim.sub','f2222222-2222-4222-8222-222222222222',true);
select set_config('request.jwt.claims','{"sub":"f2222222-2222-4222-8222-222222222222","session_id":"f2222222-2222-4222-8222-222222222222"}',true);
do $$
begin
 if public.fk_save_profile_checked('Other','','',false,'{"name":"Older client","skills":"","about":"","listed":false}') then raise exception 'other owner';end if;
 if not public.fk_save_profile_checked('My profile','','',false,null) then raise exception 'second owner';end if;
end $$;
rollback;
