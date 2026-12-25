-- Synthetic action links. Roll back every run.
\set ON_ERROR_STOP on
begin;
create schema fk_link_test;
grant usage on schema fk_link_test to anon,authenticated;
create function fk_link_test.ok(value boolean,label text) returns void language plpgsql as $$ begin if value is distinct from true then raise exception 'FAIL: %',label;end if;raise notice 'PASS: %',label;end $$;
create function fk_link_test.denied(statement text) returns boolean language plpgsql as $$begin execute statement;return false;exception when others then return true;end $$;
insert into auth.users(id) values('11111111-1111-4111-8111-111111111111'),('22222222-2222-4222-8222-222222222222');
insert into folkoop_private.pilots(user_id) values('11111111-1111-4111-8111-111111111111'),('22222222-2222-4222-8222-222222222222');
set local role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
select public.fk_save_profile('Page test owner','Private skill','Private account',true);
select public.fk_create_cooperation('project','Internal name','Private note','Private address',null,'') as cid \gset
select public.fk_manage_action(:'cid','publish',null,'Hello','Public text')->>'token' as link \gset
select fk_link_test.ok(fk_link_test.denied(format('select public.fk_manage_action(%L,''revoke'',null,null,null)',:'cid')),'stale revoke denied');
select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',true);
select fk_link_test.ok(fk_link_test.denied(format('select public.fk_manage_action(%L,''read'',null,null,null)',:'cid')),'non-owner denied');
set local role anon;
select fk_link_test.ok((select count(*)=0 from folkoop_links.action_links),'no listing');
select fk_link_test.ok(public.fk_read_action(:'link')=jsonb_build_object('id',:'cid'::uuid,'headline','Hello','invitation','Public text','kind','project'),'only reviewed fields');
select fk_link_test.ok(public.fk_read_action(gen_random_uuid()) is null,'unknown link');
set local role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
select public.fk_manage_action(:'cid','revoke',:'link',null,null);
set local role anon;
select fk_link_test.ok(public.fk_read_action(:'link') is null,'revocation');
set local role authenticated;
select public.fk_create_cooperation('purchase','Private purchase','Private notes','Private pickup',12,'kg') as lot \gset
select public.fk_manage_action(:'lot','publish',null,'Group order','Join us')->>'token' as first_link \gset
select public.fk_manage_action(:'lot','publish',:'first_link','Group order','Updated')->>'token' as new_link \gset
set local role anon;
select fk_link_test.ok(public.fk_read_action(:'first_link') is null,'replacement expires first link');
select fk_link_test.ok(public.fk_read_action(:'new_link')->>'kind'='purchase','purchase projection');
reset role;
update public.fk_cooperations set status='cancelled' where id=:'lot';
set local role anon;
select fk_link_test.ok(public.fk_read_action(:'new_link') is null,'cancelled purchase expires link');
rollback;
