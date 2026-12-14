-- FK-WEB-007 C01. Disposable PostgreSQL and synthetic users only.
\set ON_ERROR_STOP on
begin;

create schema fk_tier_test;
grant usage on schema fk_tier_test to authenticated;
create function fk_tier_test.ok(value boolean,label text) returns void language plpgsql as $$
begin
 if value is distinct from true then raise exception 'FAIL: %',label; end if;
 raise notice 'PASS: %',label;
end $$;
create function fk_tier_test.rejected(statement text,expected text) returns boolean language plpgsql as $$
begin
 execute statement;
 return false;
exception when raise_exception or insufficient_privilege then
 if sqlerrm<>expected then raise; end if;
 return true;
end $$;
grant execute on all functions in schema fk_tier_test to authenticated;

select '[{"min_quantity":25,"unit_price":38},{"min_quantity":50,"unit_price":32},{"min_quantity":75,"unit_price":25}]' as tiers,
       '[{"min_quantity":25,"unit_price":38}]' as one_tier,
       '10101010-1010-4010-8010-101010101010' as buyer,
       '20202020-2020-4020-8020-202020202020' as second_buyer,
       '30303030-3030-4030-8030-303030303030' as supplier,
       '40404040-4040-4040-8040-404040404040' as third_buyer \gset
insert into auth.users(id) values (:'buyer'),(:'second_buyer'),(:'supplier'),(:'third_buyer');
insert into folkoop_private.pilots(user_id) values (:'buyer'),(:'second_buyer'),(:'supplier'),(:'third_buyer');

select fk_tier_test.ok(not has_table_privilege('authenticated','public.fk_purchase_offers','insert,update,delete')
 and not has_function_privilege('anon',
 'public.fk_save_purchase_offer_tiers(uuid,numeric,text,numeric,numeric,text,numeric,integer,date,text,jsonb,timestamptz)','execute')
 and not has_function_privilege('authenticated',
 'folkoop_private.write_purchase_offer(uuid,numeric,text,numeric,numeric,text,numeric,integer,date,text,jsonb,timestamptz)','execute'),
 'no direct price edits or anonymous writes');
select fk_tier_test.ok(bool_and(folkoop_private.purchase_rate(45,:'tiers',q)=rate),
 'discount applies to every unit exactly at each threshold')
 from (values (10,45),(24.999,45),(25,38),(49.999,38),(50,32),(74.999,32),(75,25),(80,25)) as examples(q,rate);
select fk_tier_test.ok(folkoop_private.valid_purchase_price_tiers(
 jsonb_agg(jsonb_build_object('min_quantity',q+0.001,'unit_price',45.01-q) order by q),10,45,null),
 'eight numeric thresholds and no stock limit are valid') from generate_series(11,18) as q;

set local role authenticated;
select set_config('request.jwt.claim.sub',:'buyer',true);
select public.fk_save_profile('Owner','Buyer','',true);
select public.fk_create_cooperation('purchase','Shared pellets','Tiers test','Göteborg',80,'kg') as cid \gset
select public.fk_set_purchase_commitment(:'cid',43,'private-owner');
select set_config('request.jwt.claim.sub',:'second_buyer',true);
select public.fk_save_profile('Member','Buyer','',true);
select public.fk_join_cooperation(:'cid');
select public.fk_set_purchase_commitment(:'cid',7,'private-member');
select set_config('request.jwt.claim.sub',:'supplier',true);
select fk_tier_test.ok(fk_tier_test.rejected(format(
 $q$select public.fk_save_purchase_offer_tiers(%L,45,'SEK',10,80,'pickup',0,2,current_date+30,'',%L)$q$,
 :'cid',:'tiers'),'DISCOVERABLE_PROFILE_REQUIRED'),'unlisted supplier is refused');
select public.fk_save_profile('Supplier','Delivery','',true);
select public.fk_save_purchase_offer_tiers(:'cid',45,'SEK',10,80,'pickup',0,2,current_date+30,'private-offer',:'one_tier') as offer \gset
select updated_at::text as version1 from public.fk_purchase_offers where id=:'offer' \gset
select set_config('request.jwt.claim.sub',:'buyer',true);
select public.fk_choose_purchase_offer(:'cid',:'offer');
select set_config('request.jwt.claim.sub',:'supplier',true);

-- Rejected saves must not clear the selection or silently lower a price.
select fk_tier_test.ok(fk_tier_test.rejected(format(
 $q$select public.fk_save_purchase_offer_tiers(%L,45,'SEK',10,80,'pickup',0,2,current_date+30,'','[]')$q$,
 :'cid'),'VERSION_CONFLICT'),'a new-offer form cannot overwrite an existing offer');
select fk_tier_test.ok(bool_and(fk_tier_test.rejected(format(
 $q$select public.fk_save_purchase_offer_tiers(%L,45,'SEK',10,80,'pickup',0,2,current_date+30,'',%L::jsonb,%L)$q$,
 :'cid',bad,:'version1'),'INVALID_PRICE_TIERS')),'reject malformed, excessive, unordered and inaccessible breaks')
 from (
  values (null::text), ('null'), ('{}'), ('[null]'), ('[1]'), ('[{"min_quantity":12}]'),
   ('[{"min_quantity":"12","unit_price":35}]'), ('[{"min_quantity":12,"unit_price":"35"}]'),
   ('[{"min_quantity":12,"unit_price":35,"extra":"private"}]'),
   ('[{"min_quantity":10,"unit_price":35}]'), ('[{"min_quantity":80.001,"unit_price":35}]'),
   ('[{"min_quantity":15.0001,"unit_price":35}]'), ('[{"min_quantity":12,"unit_price":35.001}]'),
   ('[{"min_quantity":12,"unit_price":0}]'), ('[{"min_quantity":12,"unit_price":45}]'),
   ('[{"min_quantity":12,"unit_price":34},{"min_quantity":12,"unit_price":30}]'),
   ('[{"min_quantity":12,"unit_price":34},{"min_quantity":11,"unit_price":30}]'),
   ('[{"min_quantity":12,"unit_price":34},{"min_quantity":13,"unit_price":35}]')
  union all
  select jsonb_agg(jsonb_build_object('min_quantity',q,'unit_price',45-q) order by q)::text from generate_series(11,19) as q
 ) as cases(bad);
select fk_tier_test.ok(fk_tier_test.rejected(format(
 $q$select public.fk_save_purchase_offer_tiers(%L,45.001,'SEK',10,80,'pickup',0,2,current_date+30,'',%L,%L)$q$,
 :'cid',:'tiers',:'version1'),'INVALID_PRICE_TIERS'),'base rate is exact to the cent');
select fk_tier_test.ok(fk_tier_test.rejected(format(
 $q$select public.fk_save_purchase_offer(%L,51,'SEK',10,80,'pickup',0,2,current_date+30,'')$q$,:'cid'),
 'VERSION_CONFLICT'),'legacy editor cannot remove tiers');
select set_config('request.jwt.claim.sub',:'buyer',true);
select fk_tier_test.ok((select stage='offer_selected' from public.fk_purchase_process where cooperation_id=:'cid')
 and (select price_tiers=:'one_tier'::jsonb and unit_price=45 from public.fk_purchase_offers where id=:'offer'),
 'failed edits leave selected price and tiers intact');
select set_config('request.jwt.claim.sub',:'supplier',true);
select fk_tier_test.ok(public.fk_save_purchase_offer_tiers(:'cid',45,'SEK',10,80,'pickup',0,2,current_date+30,
 'private-offer',:'tiers',:'version1')=:'offer','one offer per supplier');
select updated_at::text as version2 from public.fk_purchase_offers where id=:'offer' \gset
select fk_tier_test.ok(:'version2'::timestamptz>:'version1'::timestamptz,
 'the version advances even inside a single transaction');
select set_config('request.jwt.claim.sub',:'buyer',true);
select fk_tier_test.ok((select stage='collecting' from public.fk_purchase_process where cooperation_id=:'cid')
 and not exists(select from public.fk_purchase_offer_choice where cooperation_id=:'cid')
 and exists(select from public.fk_cooperation_activity where cooperation_id=:'cid' and event_type='offer_changed' and label='updated'),
 'tier-only edit invalidates selection and creates an activity');
select public.fk_choose_purchase_offer(:'cid',:'offer');
select set_config('request.jwt.claim.sub',:'supplier',true);
select fk_tier_test.ok(fk_tier_test.rejected(format(
 $q$select public.fk_save_purchase_offer_tiers(%L,45,'SEK',10,80,'pickup',0,2,current_date+30,'','[]',%L)$q$,
 :'cid',:'version1'),'VERSION_CONFLICT') and (select updated_at=:'version2' and price_tiers=:'tiers'::jsonb
 from public.fk_purchase_offers where id=:'offer'),'a stale editor cannot erase the new schedule or its selection');
select set_config('request.jwt.claim.sub',:'buyer',true);
select public.fk_start_purchase_confirmation(:'cid',now()+interval '1 day');
select round_token as r1 from public.fk_purchase_process where cooperation_id=:'cid' \gset
select fk_tier_test.ok(fk_tier_test.rejected(format(
 $q$select public.fk_confirm_purchase_participation(%L,true,'')$q$,:'cid'),'VERSION_CONFLICT'),
 'unversioned clients cannot approve a tiered offer even in round one');
select public.fk_reply_purchase_round(:'cid',:'r1',true,'private-yes');
select set_config('request.jwt.claim.sub',:'supplier',true);
select fk_tier_test.ok(fk_tier_test.rejected(format(
 $q$select public.fk_save_purchase_offer_tiers(%L,45,'SEK',10,80,'pickup',0,2,current_date+30,'','[]',%L)$q$,
 :'cid',:'version2'),'FROZEN_PROCESS'),'cannot change a live schedule');
select set_config('request.jwt.claim.sub',:'second_buyer',true);
select public.fk_reply_purchase_round(:'cid',:'r1',true,'private-second');
select public.fk_reply_purchase_round(:'cid',:'r1',false,'private-no');
select set_config('request.jwt.claim.sub',:'buyer',true);
select round_token as r1b from public.fk_purchase_process where cooperation_id=:'cid' and round_number=1 \gset
select fk_tier_test.ok(:'r1b'<>:'r1' and (select count(*)=2 and bool_and(round_token=:'r1b' and
 ((user_id=:'buyer' and decision='pending' and decided_at is null and note='private-yes')
 or (user_id=:'second_buyer' and decision='declined' and note='private-no')))
 from public.fk_purchase_confirmations where cooperation_id=:'cid')
 and (select count(*)=3 from public.fk_cooperation_activity where cooperation_id=:'cid' and event_type='confirmation_changed'),
 '50 to 43 kg raises the rate, renews remaining consent and preserves notes without fabricating replies');
select fk_tier_test.ok(fk_tier_test.rejected(format(
 $q$select public.fk_reply_purchase_round(%L,%L,true,'')$q$,:'cid',:'r1'),'VERSION_CONFLICT')
 and fk_tier_test.rejected(format(
 $q$select public.fk_order_purchase_round(%L,%L,'EXT',null,'','',null,null)$q$,:'cid',:'r1b'),'PENDING_CONFIRMATIONS'),
 'no stale approval or order after a rate increase');
select public.fk_reply_purchase_round(:'cid',:'r1b',true,'renewed');
select public.fk_reset_purchase_round(:'cid',:'r1b');

-- Same tier at 43 and 50 kg. A fixed delivery fee still increases the unit cost.
select set_config('request.jwt.claim.sub',:'supplier',true);
select public.fk_save_purchase_offer_tiers(:'cid',45,'SEK',10,80,'delivery',20,2,current_date+30,'',:'one_tier',:'version2');
select updated_at::text as version3 from public.fk_purchase_offers where id=:'offer' \gset
select set_config('request.jwt.claim.sub',:'buyer',true);
select public.fk_choose_purchase_offer(:'cid',:'offer');
select public.fk_start_purchase_confirmation(:'cid',now()+interval '1 day');
select round_token as r2 from public.fk_purchase_process where cooperation_id=:'cid' \gset
select public.fk_reply_purchase_round(:'cid',:'r2',true,'');
select set_config('request.jwt.claim.sub',:'second_buyer',true);
select public.fk_reply_purchase_round(:'cid',:'r2',true,'');
select public.fk_reply_purchase_round(:'cid',:'r2',false,'');
select fk_tier_test.ok((select decision='pending' and round_token<>:'r2' from public.fk_purchase_confirmations
 where cooperation_id=:'cid' and user_id=:'buyer'),'higher delivery share requires new consent');
select set_config('request.jwt.claim.sub',:'supplier',true);
select public.fk_withdraw_purchase_offer(:'cid');
select fk_tier_test.ok(fk_tier_test.rejected(format(
 $q$select public.fk_save_purchase_offer_tiers(%L,45,'SEK',10,80,'pickup',0,2,current_date+30,'','[]',%L)$q$,
 :'cid',:'version3'),'VERSION_CONFLICT'),'an old editor cannot revive a withdrawn offer');
select public.fk_save_purchase_offer_tiers(:'cid',45,'SEK',10,80,'pickup',0,2,current_date+30,'','[]');
select public.fk_save_purchase_offer(:'cid',44,'SEK',10,80,'pickup',0,2,current_date+30,'');
select fk_tier_test.ok((select price_tiers='[]'::jsonb and unit_price=44 from public.fk_purchase_offers where id=:'offer'),
 'explicit removal permits legacy flat saves');

-- A pickup in the same tier only changes the token. Remaining replies stay valid.
select updated_at::text as version4 from public.fk_purchase_offers where id=:'offer' \gset
select public.fk_save_purchase_offer_tiers(:'cid',45,'SEK',10,80,'pickup',0,2,current_date+30,'',:'one_tier',:'version4');
select set_config('request.jwt.claim.sub',:'buyer',true);
select public.fk_choose_purchase_offer(:'cid',:'offer');
select public.fk_start_purchase_confirmation(:'cid',now()+interval '1 day');
select round_token as r3 from public.fk_purchase_process where cooperation_id=:'cid' \gset
select public.fk_reply_purchase_round(:'cid',:'r3',true,'');
select set_config('request.jwt.claim.sub',:'second_buyer',true);
select public.fk_reply_purchase_round(:'cid',:'r3',true,'');
select public.fk_reply_purchase_round(:'cid',:'r3',false,'');
select set_config('request.jwt.claim.sub',:'buyer',true);
select round_token as r3b from public.fk_purchase_process where cooperation_id=:'cid' \gset
select fk_tier_test.ok(:'r3b'<>:'r3' and (select decision='confirmed' and decided_at is not null and round_token=:'r3b'
 from public.fk_purchase_confirmations where cooperation_id=:'cid' and user_id=:'buyer')
 and fk_tier_test.rejected(format(
 $q$select public.fk_order_purchase_round(%L,%L,'EXT',null,'','',null,null)$q$,:'cid',:'r3'),'VERSION_CONFLICT'),
 'same price preserves consent while invalidating a stale order for the higher volume');
-- At this point 43 kg is orderable. The returning buyer raises it to 50.
select set_config('request.jwt.claim.sub',:'second_buyer',true);
select public.fk_reply_purchase_round(:'cid',:'r3b',true,'private-return');
select set_config('request.jwt.claim.sub',:'buyer',true);
select round_token as r3c from public.fk_purchase_process where cooperation_id=:'cid' \gset
select fk_tier_test.ok(fk_tier_test.rejected(format(
 $q$select public.fk_order_purchase_round(%L,%L,'EXT',null,'','',null,null)$q$,:'cid',:'r3b'),'VERSION_CONFLICT'),
 'a former decline becoming an approval cannot silently increase the order on a stale form');
select fk_tier_test.ok(:'r3c'<>:'r3b' and (select count(*)=2 and sum(quantity)=50
 and bool_and(round_token=:'r3c' and decision='confirmed' and decided_at is not null)
 from public.fk_purchase_confirmations where cooperation_id=:'cid'),
 'a returning buyer changes the token and keeps both approvals');
select public.fk_reset_purchase_round(:'cid',:'r3c');
select set_config('request.jwt.claim.sub',:'supplier',true);
select updated_at::text as version5 from public.fk_purchase_offers where id=:'offer' \gset
select public.fk_save_purchase_offer_tiers(:'cid',45,'SEK',10,80,'pickup',0,2,current_date+30,'private-latest',:'tiers',:'version5');

-- Third member pledges 25 kg, declines. Only 43 + 7 gets the discounted 32 rate.
select set_config('request.jwt.claim.sub',:'third_buyer',true);
select public.fk_save_profile('Third','Buyer','',true);
select public.fk_join_cooperation(:'cid');
select public.fk_set_purchase_commitment(:'cid',25,'private-third');
select set_config('request.jwt.claim.sub',:'buyer',true);
select public.fk_choose_purchase_offer(:'cid',:'offer');
select public.fk_start_purchase_confirmation(:'cid',now()+interval '1 day');
select round_token as r4 from public.fk_purchase_process where cooperation_id=:'cid' \gset
select fk_tier_test.ok(public.fk_my_purchase_savings() @> '[{"quantity":43,"volume":43,"potential":75,"basis":"if_confirm"}]'
 and public.fk_my_purchase_savings()::text not like '%private-%','pending others cannot inflate the projected share');
select public.fk_reply_purchase_round(:'cid',:'r4',true,'');
select set_config('request.jwt.claim.sub',:'second_buyer',true);
select public.fk_reply_purchase_round(:'cid',:'r4',true,'');
select set_config('request.jwt.claim.sub',:'third_buyer',true);
select public.fk_reply_purchase_round(:'cid',:'r4',false,'');
select set_config('request.jwt.claim.sub',:'buyer',true);
select public.fk_order_purchase_round(:'cid',:'r4','EXT-4',null,'','',null,null);
select fk_tier_test.ok((select reason='ordered' and confirmed_quantity=50 and pledged_quantity=75
 and effective_unit_price=32 and price_tiers=:'tiers'::jsonb and unit_price=45
 from public.fk_purchase_rounds where cooperation_id=:'cid' and round_number=4),
 'final price uses confirmed units only and preserves original schedule');
select fk_tier_test.ok((select reason='reset' and price_tiers=:'tiers'::jsonb and confirmed_quantity=43 and effective_unit_price is null
 from public.fk_purchase_rounds where cooperation_id=:'cid' and round_number=1)
 and (select reason='withdrawn' and price_tiers=:'one_tier'::jsonb and delivery_fee=20 and effective_unit_price is null
 from public.fk_purchase_rounds where cooperation_id=:'cid' and round_number=2)
 and not exists(select from public.fk_purchase_rounds r where cooperation_id=:'cid' and to_jsonb(r)::text like '%private-%'),
 'reset and withdrawn schedules survive edits without recording an order or copying notes');
select set_config('request.jwt.claim.sub',:'supplier',true);
select fk_tier_test.ok(not exists(select from public.fk_purchase_rounds where cooperation_id=:'cid'),
 'non-member supplier cannot read history');

-- FK-WEB-009. The archive, consent and personal receipt must describe the same order.
select fk_tier_test.ok(not has_function_privilege('anon','public.fk_my_purchase_savings()','execute')
 and public.fk_my_purchase_savings()='[]','anonymous access denied and no buyer data for supplier');
select set_config('request.jwt.claim.sub',:'third_buyer',true);
select fk_tier_test.ok(public.fk_my_purchase_savings()='[]','declined buyers cannot count a discount');
select set_config('request.jwt.claim.sub',:'buyer',true);
select fk_tier_test.ok(public.fk_my_purchase_savings() @> '[{"quantity":43,"basis":"ordered","rate":32,"unit_price":45}]'
 and jsonb_array_length(public.fk_my_purchase_savings())=1,'only the ordered round counts once');
select public.fk_mark_purchase_delivered(:'cid','private-drop');
select set_config('request.jwt.claim.sub',:'second_buyer',true);
select public.fk_mark_purchase_collected(:'cid',true,'private-collection');
select fk_tier_test.ok(public.fk_my_purchase_savings() @> '[{"quantity":7,"basis":"received","volume":50}]'
 and public.fk_my_purchase_savings()::text not like '%private-%'
 and public.fk_my_purchase_savings()::text not like '%'||:'buyer'||'%','own collection only, no buyer ids or notes');
select public.fk_mark_purchase_collected(:'cid',false,'');
select fk_tier_test.ok(public.fk_my_purchase_savings()->0->>'basis'='ordered','receipt withdrawal clears received savings');
select public.fk_mark_purchase_collected(:'cid',true,'');
select public.fk_block(:'supplier',true);
select fk_tier_test.ok(public.fk_my_purchase_savings()='[]','blocked supplier excluded');
select public.fk_block(:'supplier',false);
select set_config('request.jwt.claim.sub',:'buyer',true);
select public.fk_finish_purchase(:'cid','One pickup was missed.');
select fk_tier_test.ok(public.fk_my_purchase_savings()='[]','organizer closing cannot claim a missing pickup');
select set_config('request.jwt.claim.sub',:'second_buyer',true);
select fk_tier_test.ok(public.fk_my_purchase_savings()->0->>'basis'='received','retains actual pickup on completion');

reset role;
rollback;
