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
select public.fk_create_cooperation('purchase','Private purchase','Private notes','Private pickup',12,'kg') as lot \gset
select public.fk_set_purchase_commitment(:'lot',6,'private note');
select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',true);
select public.fk_save_profile('Supplier','Delivery','',true);
select public.fk_save_purchase_offer_tiers(:'lot',30,'SEK',1,12,'both',80,2,current_date+30,'private supplier','[{"min_quantity":10,"unit_price":25}]'::jsonb) as offer \gset
select fk_link_test.ok(fk_link_test.denied(format('select public.fk_share_purchase(%L,null,null,null,null)',:'lot')),'only owner can preview');
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
select public.fk_choose_purchase_offer(:'lot',:'offer');
select public.fk_manage_action(:'lot','publish',null,'Apples','Group order')->>'token' as original \gset
select fk_link_test.ok(not (public.fk_read_action(:'original')?'live'),'no implicit publication');
select public.fk_share_purchase(:'lot',:'original',null,null,null) as preview \gset
select fk_link_test.ok((:'preview'::jsonb->>'volume')::numeric=6,'pledges shown');
select public.fk_share_purchase(:'lot',:'original','Apples','Group order',:'preview')->>'token' as link \gset
set local role anon;
select fk_link_test.ok(fk_link_test.denied('select * from folkoop_links.purchase_snapshot'),'raw snapshot private');
select fk_link_test.ok(public.fk_read_action(:'link')->'live'=:'preview'::jsonb and public.fk_read_action(:'link')::text not ilike '%private%','guest sees preview only');
select fk_link_test.ok(public.fk_read_action(:'original') is null,'old link expired');
set local role authenticated;
select public.fk_set_purchase_commitment(:'lot',8,'private note');
select fk_link_test.ok((public.fk_read_action(:'link')#>>'{live,volume}')::numeric=8,'volume updates');
select fk_link_test.ok(fk_link_test.denied(format('select public.fk_share_purchase(%L,%L,''Test'',''Text'',%L)',:'lot',:'link',:'preview')),'stale preview rejected');
select public.fk_manage_action(:'lot','publish',:'link','Apples','Text only')->>'token' as plain \gset
select fk_link_test.ok(not (public.fk_read_action(:'plain')?'live'),'consent cleared on replacement');
rollback;
