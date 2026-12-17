-- Synthetic roles and a two-pixel JPEG generated in a local browser.
begin;
create schema photo_test;
grant usage on schema photo_test to authenticated;
create function photo_test.ok(b boolean) returns void language plpgsql as $$
begin if b is distinct from true then raise exception 'photo assertion failed';end if;end $$;
create function photo_test.denied(s text,t uuid,r uuid,j text) returns boolean language plpgsql as $$
begin perform public.fk_save_photo(s,t,r,j);return false;
exception when raise_exception then return sqlerrm in ('PHOTO_CONFLICT','INVALID_PHOTO','PHOTO_FORBIDDEN');end $$;
select '10101010-1010-4010-8010-101010101010' as a,'20202020-2020-4020-8020-202020202020' as b,
'30303030-3030-4030-8030-303030303030' as c,'/9j/2wBDAAkGBwgHBgkIBwgKCgkLDRYPDQwMDRsUFRAWIB0iIiAdHx8kKDQsJCYxJx8fLT0tMTU3Ojo6Iys/RD84QzQ5Ojf/2wBDAQoKCg0MDRoPDxo3JR8lNzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzf/wAARCAACAAIDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAf/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFAEBAAAAAAAAAAAAAAAAAAAAAP/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/AIaAD//Z' as pic \gset
insert into auth.users(id) values (:'a'),(:'b'),(:'c');
insert into folkoop_private.pilots(user_id) values (:'a'),(:'b'),(:'c');
select photo_test.ok(not has_table_privilege('authenticated','public.fk_photos','insert,update,delete')
 and not has_table_privilege('anon','public.fk_photos','select')
 and not has_function_privilege('anon','public.fk_save_photo(text,uuid,uuid,text)','execute'));
set local role authenticated;
select set_config('request.jwt.claim.sub',:'a',true);
select public.fk_save_profile('First','','',true);
select public.fk_create_cooperation('project','Photo check','Details','Göteborg',null,null) as project \gset
select public.fk_create_cooperation('offer','Photo offer','Details','Göteborg',null,null) as offer \gset
select public.fk_create_cooperation('purchase','Photo order','Details','Göteborg',8,'kg') as purchase \gset
select public.fk_save_photo('profile',:'a',null,:'pic') as rev \gset
select photo_test.ok(photo_test.denied('profile',:'a',null,:'pic'));
select photo_test.ok(photo_test.denied('profile',:'a',:'rev','aGVsbG8='));
select photo_test.ok(photo_test.denied('profile',:'a',:'rev',repeat('A',61444)));
select public.fk_save_photo('profile',:'a',:'rev',:'pic') as newer \gset
select photo_test.ok(photo_test.denied('profile',:'a',:'rev',null));
select public.fk_save_photo('cover',:'project',null,:'pic') as cover \gset
select public.fk_save_photo('cover',:'offer',null,:'pic') as first_offer \gset
select public.fk_edit_gallery('cover',:'offer',:'first_offer',:'pic','add',0) as second_offer \gset
select photo_test.ok((select photo_count=2 from public.fk_photos where target=:'offer'));
select photo_test.ok(photo_test.denied('cover',:'offer',:'first_offer',null));
select public.fk_edit_gallery('cover',:'offer',:'second_offer',null,'main',1) as new_offer \gset
select public.fk_edit_gallery('cover',:'offer',:'new_offer',null,'remove',1);
select photo_test.ok((select photo_count=1 and cardinality(extras)=0 from public.fk_photos where target=:'offer'));
select public.fk_save_photo('cover',:'purchase',null,:'pic');
select photo_test.ok(photo_test.denied('outcome',:'project',null,:'pic'));
select set_config('request.jwt.claim.sub',:'b',true);
select public.fk_save_profile('Second','','',true);
select photo_test.ok((select count(*)=4 from public.fk_photos));
select photo_test.ok(photo_test.denied('cover',:'project',:'cover',:'pic'));
select photo_test.ok(photo_test.denied('profile',:'a',:'newer',null));
select public.fk_join_cooperation(:'project');
reset role;
insert into public.fk_project_tasks(cooperation_id,creator_id,assignee_id,title,status,work_stage)
 values(:'project',:'a',:'b','Prepare room','doing','working') returning id as task \gset
set local role authenticated;
select set_config('request.jwt.claim.sub',:'b',true);
select public.fk_save_photo('task',:'task',null,:'pic') as task_photo \gset
select set_config('request.jwt.claim.sub',:'a',true);
select photo_test.ok(not exists(select from public.fk_photos where task_id=:'task'));
select public.fk_save_profile('First','','',false);
reset role;
update public.fk_project_tasks set work_stage='submitted',result_note='Finished' where id=:'task';
set local role authenticated;
select photo_test.ok(exists(select from public.fk_photos where task_id=:'task'));
select set_config('request.jwt.claim.sub',:'b',true);
select photo_test.ok(photo_test.denied('task',:'task',:'task_photo',:'pic'));
select photo_test.ok(not exists(select from public.fk_photos where profile_id=:'a'));
select set_config('request.jwt.claim.sub',:'c',true);
select photo_test.ok(not exists(select from public.fk_photos where task_id=:'task'));
reset role;
update public.fk_cooperations set status='done' where id=:'project';
set local role authenticated;
select set_config('request.jwt.claim.sub',:'a',true);
select public.fk_save_photo('outcome',:'project',null,:'pic');
select public.fk_save_photo('profile',:'a',:'newer',null);
select photo_test.ok(not exists(select from public.fk_photos where profile_id=:'a'));
reset role;
delete from public.fk_project_tasks where id=:'task';
select photo_test.ok(not exists(select from public.fk_photos where task_id=:'task'));
rollback;
