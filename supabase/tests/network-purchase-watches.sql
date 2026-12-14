-- FK-WEB-008 C01. Disposable PostgreSQL and synthetic users only.
\set ON_ERROR_STOP on
begin;

create schema fk_watch_test;
grant usage on schema fk_watch_test to authenticated;
create function fk_watch_test.ok(value boolean,label text) returns void language plpgsql as $$
begin
 if value is distinct from true then raise exception 'FAIL: %',label; end if;
 raise notice 'PASS: %',label;
end $$;
create function fk_watch_test.rejected(statement text,expected text) returns boolean language plpgsql as $$
begin
 execute statement;
 return false;
exception when raise_exception or insufficient_privilege then
 if sqlerrm<>expected then raise; end if;
 return true;
end $$;
grant execute on all functions in schema fk_watch_test to authenticated;

select '[{"min_quantity":25,"unit_price":38},{"min_quantity":50,"unit_price":32},{"min_quantity":75,"unit_price":25}]' as tiers,
       '[{"min_quantity":25,"unit_price":38}]' as one_tier,
       '10101010-1010-4010-8010-101010101010' as buyer,
       '20202020-2020-4020-8020-202020202020' as second_buyer,
       '30303030-3030-4030-8030-303030303030' as supplier,
       '40404040-4040-4040-8040-404040404040' as third_buyer \gset
insert into auth.users(id) values (:'buyer'),(:'second_buyer'),(:'supplier'),(:'third_buyer');
insert into folkoop_private.pilots(user_id) values (:'buyer'),(:'second_buyer'),(:'supplier'),(:'third_buyer');

set local role authenticated;
select set_config('request.jwt.claim.sub',:'buyer',true);
select public.fk_save_profile('Owner','Buyer','',true);
select public.fk_create_cooperation('purchase','Shared pellets','Tiers test','Göteborg',80,'kg') as cid \gset
select public.fk_set_purchase_commitment(:'cid',43,'private-owner');
select set_config('request.jwt.claim.sub',:'second_buyer',true);
select public.fk_save_profile('Member','Buyer','',true);
select public.fk_join_cooperation(:'cid');
select fk_watch_test.ok(public.fk_purchase_opportunities()->0->>'basis'='listing','group without selected offer shows no price');
select public.fk_set_purchase_commitment(:'cid',7,'private-member');
select set_config('request.jwt.claim.sub',:'supplier',true);
select public.fk_save_profile('Supplier','Delivery','',true);
select public.fk_save_purchase_offer_tiers(:'cid',45,'SEK',10,80,'pickup',0,2,current_date+30,'private-offer',:'tiers') as offer \gset
select updated_at::text as version1 from public.fk_purchase_offers where id=:'offer' \gset
select set_config('request.jwt.claim.sub',:'buyer',true);
select public.fk_choose_purchase_offer(:'cid',:'offer');

-- FK-WEB-010. Don't leak supply terms or one member's interest to another.
select fk_watch_test.ok(not has_function_privilege('anon','public.fk_purchase_opportunities()','execute')
 and not has_function_privilege('anon','public.fk_open_purchase_ids()','execute'),'no anonymous feed');
select fk_watch_test.ok(public.fk_purchase_opportunities() @> '[{"quantity":43,"basis":"pledged","volume":50}]'
 and jsonb_array_length(public.fk_purchase_opportunities())=1,'one row for my existing pledge');

select fk_watch_test.ok(not has_table_privilege('authenticated','public.fk_purchase_price_watches','insert,update,delete')
 and not has_function_privilege('anon','public.fk_set_purchase_price_watch(uuid,uuid,timestamptz,text,numeric,uuid)','execute'),'no direct or anonymous writes');
select fk_watch_test.ok(fk_watch_test.rejected(format(
 $q$select public.fk_set_purchase_price_watch(%L,%L,%L,'kg',24.99,null)$q$,:'cid',:'offer',:'version1'),'INVALID_INPUT'),'impossible target');
select fk_watch_test.ok(fk_watch_test.rejected(format(
 $q$select public.fk_set_purchase_price_watch(%L,%L,%L,'kg',32.001,null)$q$,:'cid',:'offer',:'version1'),'INVALID_INPUT'),'fractions of cents');
select fk_watch_test.ok(fk_watch_test.rejected(format(
 $q$select public.fk_set_purchase_price_watch(%L,%L,now()+interval '1 day','kg',32,null)$q$,:'cid',:'offer'),'VERSION_CONFLICT'),'stale offer');
select public.fk_block(:'supplier',true);
select fk_watch_test.ok(public.fk_purchase_opportunities()='[]','blocked provider not recommended');
select fk_watch_test.ok(fk_watch_test.rejected(format(
 $q$select public.fk_set_purchase_price_watch(%L,%L,%L,'kg',32,null)$q$,:'cid',:'offer',:'version1'),'VERSION_CONFLICT'),'blocked provider');
select public.fk_block(:'supplier',false);
select set_config('request.jwt.claim.sub',:'third_buyer',true);
select public.fk_save_profile('Other','Members','',true);
select fk_watch_test.ok(public.fk_purchase_opportunities()=jsonb_build_array(jsonb_build_object(
 'basis','listing','title','Shared pellets','id',:'cid'::uuid,'place','Göteborg')),'only public listing data before joining');
select public.fk_block(:'buyer',true);
select fk_watch_test.ok(public.fk_purchase_opportunities()='[]','blocked organizer hidden');
select public.fk_block(:'buyer',false);
select public.fk_join_cooperation(:'cid');
select fk_watch_test.ok(public.fk_purchase_opportunities()->0->>'basis'='group' and
 not (public.fk_purchase_opportunities()->0 ? 'quantity'),'group rate without invented personal share');
select public.fk_set_purchase_price_watch(:'cid',:'offer',:'version1','kg',38,null);
select public.fk_leave_cooperation(:'cid');
select public.fk_join_cooperation(:'cid');
select fk_watch_test.ok(not exists(select from public.fk_purchase_price_watches),'leaving deletes target even after rejoin');
select public.fk_leave_cooperation(:'cid');
select set_config('request.jwt.claim.sub',:'buyer',true);
select public.fk_set_purchase_price_watch(:'cid',:'offer',:'version1','kg',29,null);
select watch_id as v1 from public.fk_purchase_price_watches \gset
select public.fk_set_purchase_price_watch(:'cid',:'offer',:'version1','kg',32.01,:'v1');
select watch_id as v2 from public.fk_purchase_price_watches \gset
select fk_watch_test.ok(fk_watch_test.rejected(format(
 $q$select public.fk_set_purchase_price_watch(%L,%L,%L,'kg',null,%L)$q$,:'cid',:'offer',:'version1',:'v1'),'VERSION_CONFLICT'),'stale cancellation rejected');
select fk_watch_test.ok((select hit_at is null and target=32.01 from public.fk_purchase_price_watches),'pledges alone cannot trigger');
select set_config('request.jwt.claim.sub',:'supplier',true);
select fk_watch_test.ok(not exists(select from public.fk_purchase_price_watches),'private target hidden from supplier');
select fk_watch_test.ok(fk_watch_test.rejected(format(
 $q$select public.fk_set_purchase_price_watch(%L,%L,%L,'kg',32,null)$q$,:'cid',:'offer',:'version1'),'MEMBERSHIP_REQUIRED'),'nonmember cannot subscribe');
select set_config('request.jwt.claim.sub',:'buyer',true);
select public.fk_start_purchase_confirmation(:'cid',now()+interval '1 day');
select set_config('request.jwt.claim.sub',:'third_buyer',true);
select fk_watch_test.ok(public.fk_purchase_opportunities()='[]','no new entries into frozen roster');
select set_config('request.jwt.claim.sub',:'buyer',true);
select fk_watch_test.ok(public.fk_purchase_opportunities() @> '[{"basis":"if_confirm","volume":43,"potential":50}]'
 and public.fk_purchase_opportunities()::text not like '%private-%'
 and public.fk_purchase_opportunities()::text not like '%'||:'second_buyer'||'%','pending buyer sees personal projection only');
select round_token as r1 from public.fk_purchase_process where cooperation_id=:'cid' \gset
select public.fk_reply_purchase_round(:'cid',:'r1',true,'');
select fk_watch_test.ok((select hit_at is null from public.fk_purchase_price_watches),'43kg only, 38 is above 32.01');
select set_config('request.jwt.claim.sub',:'second_buyer',true);
select fk_watch_test.ok(not exists(select from public.fk_purchase_price_watches),'other member cannot see owner target');
select public.fk_reply_purchase_round(:'cid',:'r1',true,'');
select public.fk_set_purchase_price_watch(:'cid',:'offer',:'version1','kg',32,null);
select fk_watch_test.ok((select hit_at is not null and hit_price=32 from public.fk_purchase_price_watches),'already at target');
select watch_id as theirs from public.fk_purchase_price_watches \gset
select public.fk_set_purchase_price_watch(:'cid',:'offer',:'version1','kg',null,:'theirs');
select fk_watch_test.ok(not exists(select from public.fk_purchase_price_watches),'unsubscribe');
select set_config('request.jwt.claim.sub',:'buyer',true);
select fk_watch_test.ok((select hit_at is not null and hit_price=32 and watch_id=:'v2' from public.fk_purchase_price_watches),'reached by another member');
select hit_at::text as hit from public.fk_purchase_price_watches \gset
select public.fk_set_purchase_price_watch(:'cid',:'offer',:'version1','kg',32.01,:'v2');
select public.fk_reply_purchase_round(:'cid',:'r1',true,'update note');
select fk_watch_test.ok((select count(*)=1 and bool_and(hit_at=:'hit' and watch_id=:'v2') from public.fk_purchase_price_watches),'no duplicate or rearm');
select public.fk_reset_purchase_round(:'cid',:'r1');
select public.fk_choose_purchase_offer(:'cid',null);
select fk_watch_test.ok(not exists(select from public.fk_purchase_price_watches),'deselection retires subscription');
rollback;
