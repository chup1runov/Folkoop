-- Disposable PostgreSQL only. Synthetic identities; transaction always rolls back.
\set ON_ERROR_STOP on
begin;
create schema feedback_test;
grant usage on schema feedback_test to authenticated;
create function feedback_test.ok(v boolean,label text) returns void language plpgsql as $$
begin if v is distinct from true then raise exception 'FAIL: %',label; end if; raise notice 'PASS: %',label; end $$;
create function feedback_test.rejected(statement text) returns boolean language plpgsql as $$
begin execute statement; return false; exception when others then return true; end $$;
grant execute on all functions in schema feedback_test to authenticated;
insert into auth.users values('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'),('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'),('cccccccc-cccc-4ccc-8ccc-cccccccccccc');
insert into auth.sessions(id,user_id) select id,id from auth.users;
insert into folkoop_private.pilots(user_id) select id from auth.users;
set local role authenticated;
select set_config('request.jwt.claim.sub','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',true);
select set_config('request.jwt.claims','{"session_id":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"}',true);
select public.fk_save_profile('Alice','','',true);
select public.fk_create_cooperation('project','Swedish meeting','Free meeting','Göteborg',null,'') as cid \gset
select public.fk_create_project_task(:'cid','First result','',null) as one \gset
select public.fk_create_project_task(:'cid','Second result','',null) as two \gset
select set_config('request.jwt.claim.sub','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',true);
select set_config('request.jwt.claims','{"session_id":"bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb"}',true);
select public.fk_save_profile('Bob','','',true);
select public.fk_join_cooperation(:'cid');
select auth.uid() as worker \gset
select public.fk_task_work_action(:'one',0,'claim','');
select public.fk_task_work_action(:'one',1,'submit','Finished');
select public.fk_task_work_action(:'two',0,'claim','');
select public.fk_task_work_action(:'two',1,'submit','Finished again');
select set_config('request.jwt.claim.sub','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',true);
select set_config('request.jwt.claims','{"session_id":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"}',true);
select feedback_test.ok(feedback_test.rejected(format('select public.fk_review_result(%L,2,null,''clear'')',:'one')),'pending result');
select public.fk_task_work_action(:'one',2,'approve','');
select public.fk_task_work_action(:'two',2,'approve','');
select public.fk_review_result(:'one',3,null,'clear');
select public.fk_review_result(:'two',3,null,'clear');
select feedback_test.ok(feedback_test.rejected(format('select public.fk_review_result(%L,3,null,''clear'')',:'two')),'stale vote');
select feedback_test.ok(feedback_test.rejected(format('select public.fk_review_result(%L,3,''clear'',''fake'')',:'two')),'invalid tag');
select feedback_test.ok(public.fk_result_summary(:'worker') @> '{"results":2,"people":1,"clear":1}'::jsonb,'one reviewer counts once');
select public.fk_review_result(:'one',3,'clear','helpful');
select public.fk_review_result(:'two',3,'clear',null);
select set_config('request.jwt.claim.sub','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',true);
select set_config('request.jwt.claims','{"session_id":"bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb"}',true);
select feedback_test.ok(public.fk_result_summary(:'worker') @> '{"results":2,"people":1,"helpful":1}'::jsonb,'edit and withdrawal');
select feedback_test.ok(feedback_test.rejected(format('select public.fk_review_result(%L,3,null,''clear'')',:'two')),'self review');
select set_config('request.jwt.claim.sub','cccccccc-cccc-4ccc-8ccc-cccccccccccc',true);
select set_config('request.jwt.claims','{"session_id":"cccccccc-cccc-4ccc-8ccc-cccccccccccc"}',true);
select feedback_test.ok(public.fk_result_summary(:'worker') @> '{"results":0,"people":0}'::jsonb,'private');
select feedback_test.ok(feedback_test.rejected(format('select public.fk_review_result(%L,3,null,''clear'')',:'two')),'outsider');
select set_config('request.jwt.claim.sub','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',true);
select set_config('request.jwt.claims','{"session_id":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"}',true);
select public.fk_review_result(:'one',3,'helpful',null);
select feedback_test.ok(public.fk_result_summary(:'worker') @> '{"results":2,"people":0}'::jsonb,'withdraw all');
select feedback_test.ok(public.fk_my_benefits() @> '{"received":2}','two accepted results');
select feedback_test.ok(feedback_test.rejected(format('select public.fk_note_receipt(%L,500,null)',:'one')),'not assignee');
select set_config('request.jwt.claim.sub',:'worker',true);
select set_config('request.jwt.claims',json_build_object('session_id',:'worker')::text,true);
select public.fk_note_receipt(:'one',1255,null);
select feedback_test.ok(public.fk_my_benefits() @> '{"people":1,"earned":1255}','one person and öre');
select feedback_test.ok(feedback_test.rejected(format('select public.fk_note_receipt(%L,500,null)',:'one')),'stale receipt');
select set_config('request.jwt.claim.sub','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',true);
select set_config('request.jwt.claims','{"session_id":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"}',true);
select feedback_test.ok(not exists(select from public.fk_personal_receipts) and public.fk_my_benefits() @> '{"earned":null}','private even from reviewer');
select set_config('request.jwt.claim.sub',:'worker',true);
select set_config('request.jwt.claims',json_build_object('session_id',:'worker')::text,true);
select public.fk_note_receipt(:'one',2000,1255);
select public.fk_note_receipt(:'one',null,2000);
select feedback_test.ok(public.fk_my_benefits() @> '{"earned":null}','cleared');
reset role;
update public.fk_task_work_events set created_at=case when task_id=:'one' then '2026-11-30 22:59:59+00'::timestamptz else '2026-11-30 23:00:00+00'::timestamptz end where action='approve';
set local role authenticated;
select feedback_test.ok(public.fk_my_benefits()->'monthly'='{"2026-11":{"deals":1,"people":1,"newcomers":1,"saved":{}},"2026-12":{"deals":1,"people":1,"newcomers":0,"saved":{}}}'::jsonb,'Stockholm boundary, first contact only once');
select feedback_test.ok(not exists(select from jsonb_array_elements(public.fk_my_benefits()->'history') x where x ?| array['partner','helped','activity']),'no counterpart ids');
rollback;
