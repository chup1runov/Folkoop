-- FK-WEB-006 C01/C02. Synthetic users and disposable PostgreSQL only.
\set ON_ERROR_STOP on
begin;

create schema fk_round_test;
grant usage on schema fk_round_test to authenticated;
create function fk_round_test.ok(value boolean,label text) returns void language plpgsql as $$
begin
 if value is distinct from true then raise exception 'FAIL: %',label; end if;
 raise notice 'PASS: %',label;
end $$;
-- Let unexpected SQL errors (including missing functions) fail the suite.
create function fk_round_test.rejected(statement text,expected text default null) returns boolean language plpgsql as $$
begin
 execute statement;
 return false;
exception when check_violation then
 if expected is distinct from 'CHECK_VIOLATION' then raise; end if;
 return true;
when raise_exception or insufficient_privilege then
 if expected is not null and sqlerrm<>expected then raise; end if;
 return true;
end $$;
grant execute on all functions in schema fk_round_test to authenticated;

select '10101010-1010-4010-8010-101010101010' as buyer,
       '20202020-2020-4020-8020-202020202020' as second_buyer,
       '30303030-3030-4030-8030-303030303030' as supplier,
       '40404040-4040-4040-8040-404040404040' as outsider \gset
insert into auth.users(id) values (:'buyer'),(:'second_buyer'),(:'supplier'),(:'outsider');
insert into folkoop_private.pilots(user_id) values (:'buyer'),(:'second_buyer'),(:'supplier'),(:'outsider');
select fk_round_test.ok(
 not has_table_privilege('authenticated','public.fk_purchase_rounds','insert,update,delete,truncate')
 and not has_table_privilege('anon','public.fk_purchase_rounds','select,insert,update,delete,truncate'),
 'no direct history edits or anonymous reads');

set local role authenticated;
select set_config('request.jwt.claim.sub',:'buyer',true);
select public.fk_save_profile('Owner','Buyer','',true);
select public.fk_create_cooperation('purchase','Shared pellets','Rounds test','Göteborg',8,'kg') as cid \gset
select public.fk_set_purchase_commitment(:'cid',3,'private-pledge');
select set_config('request.jwt.claim.sub',:'second_buyer',true);
select public.fk_save_profile('Member','Buyer','',true);
select public.fk_join_cooperation(:'cid');
select public.fk_set_purchase_commitment(:'cid',5,'private-member');
select set_config('request.jwt.claim.sub',:'supplier',true);
select public.fk_save_profile('Supplier','Delivery','',true);
select public.fk_save_purchase_offer(:'cid',100,'SEK',5,8,'delivery',40,2,current_date+30,'private-offer') as offer \gset

-- The original v020 calls still work in round 1. Only each buyer can decide.
select set_config('request.jwt.claim.sub',:'buyer',true);
select public.fk_choose_purchase_offer(:'cid',:'offer');
select public.fk_start_purchase_confirmation(:'cid',now()+interval '1 day');
select round_token as r1 from public.fk_purchase_process
 where cooperation_id=:'cid' and stage='confirming' and round_number=1 and round_size=2 and not round_subset \gset
select public.fk_confirm_purchase_participation(:'cid',true,'private-yes');
select fk_round_test.ok(fk_round_test.rejected(format(
 'select public.fk_update_cooperation(%L,''Shared pellets'',''Rounds test'',''Göteborg'',''active'',8,''tonnes'')',:'cid'),
 'FROZEN_PROCESS'),'the organizer cannot reinterpret accepted kilograms as tonnes');
select fk_round_test.ok((select decision='pending' and round_token=:'r1' from public.fk_purchase_confirmations
 where cooperation_id=:'cid' and user_id=:'second_buyer'),'owner does not confirm for another buyer');
select set_config('request.jwt.claim.sub',:'second_buyer',true);
select public.fk_block(:'supplier',true);
select fk_round_test.ok(fk_round_test.rejected(format(
 'select public.fk_reply_purchase_round(%L,%L,true,'''')',:'cid',:'r1'),'OFFER_REQUIRED'),
 'buyer cannot approve a hidden offer but can decline it');
select public.fk_reply_purchase_round(:'cid',:'r1',false,'private-no');
select public.fk_block(:'supplier',false);
select fk_round_test.ok(fk_round_test.rejected(format(
 'select public.fk_reset_purchase_round(%L,%L)',:'cid',:'r1')),'member cannot reset the group');
select set_config('request.jwt.claim.sub',:'buyer',true);
select fk_round_test.ok(fk_round_test.rejected(format(
 'select public.fk_order_purchase_round(%L,%L,''EXT'',null,'''','''',null,null)',:'cid',:'r1'),'BELOW_MINIMUM'),
 '3 confirmed kg are below the 5 kg minimum despite 8 pledged');
select public.fk_reset_purchase_confirmation(:'cid');
select fk_round_test.ok((select stage='offer_selected' and confirmation_deadline is null
 from public.fk_purchase_process where cooperation_id=:'cid') and not exists(
 select from public.fk_purchase_confirmations where cooperation_id=:'cid'),'reset restores editing and clears replies');

-- The summary is visible to current members, never to the supplier merely selected for this purchase.
select set_config('request.jwt.claim.sub',:'second_buyer',true);
select fk_round_test.ok((select reason='reset' and round_size=2 and unit_price=100 and pledged_quantity=8
 and unit='kg' and currency='SEK' and delivery_fee=40 and delivery_mode='delivery'
 and min_quantity=5 and available_quantity=8 and valid_until=current_date+30
 and started_at is not null and closed_at>=started_at and confirmation_deadline=now()+interval '1 day'
 and lead_time_days=2 and confirmed_quantity=3 and confirmed_count=1 and declined_count=1 and pending_count=0
 from public.fk_purchase_rounds where cooperation_id=:'cid' and round_number=1),'member sees exact closed totals');
select public.fk_leave_cooperation(:'cid');
select fk_round_test.ok(not exists(select from public.fk_purchase_rounds where cooperation_id=:'cid'),
 'former member loses history access immediately');
select public.fk_join_cooperation(:'cid');
select public.fk_set_purchase_commitment(:'cid',5,'private-member');
select set_config('request.jwt.claim.sub',:'outsider',true);
select public.fk_save_profile('Outsider','Buyer','',true);
select fk_round_test.ok(not exists(select from public.fk_purchase_rounds where cooperation_id=:'cid'),
 'unrelated pilot cannot read purchase history');
select set_config('request.jwt.claim.sub',:'supplier',true);
select fk_round_test.ok(exists(select from public.fk_purchase_process where cooperation_id=:'cid')
 and not exists(select from public.fk_purchase_rounds where cooperation_id=:'cid'),
 'supplier stage access does not imply history access');

-- A changed price and stock limit require a fresh selection and a fresh decision from everyone.
select public.fk_save_purchase_offer(:'cid',110,'SEK',5,7,'delivery',45,2,current_date+30,'private-price');
select set_config('request.jwt.claim.sub',:'buyer',true);
select public.fk_choose_purchase_offer(:'cid',:'offer');
select proposal_token as old_setup from public.fk_purchase_process where cooperation_id=:'cid' \gset
select public.fk_set_purchase_commitment(:'cid',3,'same volume, updated note');
select fk_round_test.ok(fk_round_test.rejected(format(
 'select public.fk_begin_purchase_round(%L,%L,%L,now()+interval ''2 days'')',:'cid',:'old_setup',:'offer'),'VERSION_CONFLICT'),
 'stale start cannot issue a request after a pledge update');
select public.fk_set_purchase_commitment(:'cid',3,'private-pledge');
select proposal_token as setup2 from public.fk_purchase_process where cooperation_id=:'cid' \gset
select fk_round_test.ok(fk_round_test.rejected(format(
 'select public.fk_begin_purchase_round(%L,%L,%L,now()+interval ''2 days'',''private notes'')',:'cid',:'setup2',:'offer'),'CHECK_VIOLATION'),
 'a selection reason must be a known category');
select public.fk_begin_purchase_round(:'cid',:'setup2',:'offer',now()+interval '2 days','total');
select round_token as r2 from public.fk_purchase_process where cooperation_id=:'cid' and round_number=2 \gset
select fk_round_test.ok(:'r2'<>:'r1' and (select count(*)=2 and bool_and(round_token=:'r2'
 and decision='pending' and decided_at is null and note='') from public.fk_purchase_confirmations
 where cooperation_id=:'cid'),'neither approval nor refusal nor note carries over');
select fk_round_test.ok(fk_round_test.rejected(format(
 'select public.fk_reply_purchase_round(%L,%L,true,'''')',:'cid',:'r1'))
 and fk_round_test.rejected(format('select public.fk_reply_purchase_round(%L,null,true,'''')',:'cid'))
 and fk_round_test.rejected(format('select public.fk_confirm_purchase_participation(%L,true,'''')',:'cid')),
 'stale, null and unversioned replies cannot confirm revised terms');
select fk_round_test.ok(fk_round_test.rejected(format('select public.fk_reset_purchase_round(%L,%L)',:'cid',:'r1'))
 and fk_round_test.rejected(format('select public.fk_reset_purchase_confirmation(%L)',:'cid')),
 'old reset actions cannot discard the new round');
select public.fk_reply_purchase_round(:'cid',:'r2',true,'');
select set_config('request.jwt.claim.sub',:'second_buyer',true);
select public.fk_reply_purchase_round(:'cid',:'r2',true,'');
select set_config('request.jwt.claim.sub',:'buyer',true);
select fk_round_test.ok(fk_round_test.rejected(format(
 'select public.fk_order_purchase_round(%L,%L,''EXT'',null,'''','''',null,null)',:'cid',:'r2'),'ABOVE_AVAILABLE'),
 '8 confirmed kg exceed the revised 7 kg cap');
select public.fk_reset_purchase_round(:'cid',:'r2');

-- Expiry is simulated only by the disposable database owner, never by a client.
select public.fk_start_purchase_confirmation(:'cid',now()+interval '2 days');
select round_token as r3 from public.fk_purchase_process where cooperation_id=:'cid' and round_number=3 \gset
select public.fk_reply_purchase_round(:'cid',:'r3',true,'private-third');
reset role;
update public.fk_purchase_process set confirmation_deadline=now()-interval '1 minute' where cooperation_id=:'cid';
set local role authenticated;
select fk_round_test.ok(fk_round_test.rejected(format(
 'select public.fk_reopen_purchase_round(%L,%L,now()+interval ''1 day'')',:'cid',:'r3'),'OFFER_REQUIRED'),
 '3 kg cannot form a viable subgroup');
select set_config('request.jwt.claim.sub',:'supplier',true);
select public.fk_withdraw_purchase_offer(:'cid');
select set_config('request.jwt.claim.sub',:'buyer',true);
select fk_round_test.ok((select stage='collecting' from public.fk_purchase_process where cooperation_id=:'cid')
 and not exists(select from public.fk_purchase_confirmations where cooperation_id=:'cid')
 and (select reason='withdrawn' and unit_price=110 and confirmed_quantity=3 and pending_count=1
 from public.fk_purchase_rounds where cooperation_id=:'cid' and round_number=3),
 'supplier withdrawal archives the selected terms and responses before clearing them');

-- Only the second buyer confirms. Even the owner is excluded from the new group of buyers.
select set_config('request.jwt.claim.sub',:'supplier',true);
select public.fk_save_purchase_offer(:'cid',120,'SEK',5,8,'delivery',50,2,current_date+30,'private-final');
select set_config('request.jwt.claim.sub',:'buyer',true);
select public.fk_choose_purchase_offer(:'cid',:'offer');
select public.fk_start_purchase_confirmation(:'cid',now()+interval '2 days');
select round_token as r4 from public.fk_purchase_process where cooperation_id=:'cid' and round_number=4 \gset
select set_config('request.jwt.claim.sub',:'second_buyer',true);
select public.fk_reply_purchase_round(:'cid',:'r4',true,'private-fourth');
select set_config('request.jwt.claim.sub',:'buyer',true);
select fk_round_test.ok(fk_round_test.rejected(format(
 'select public.fk_reopen_purchase_round(%L,%L,now()+interval ''1 day'')',:'cid',:'r4'),'CONFIRMATION_STILL_OPEN'),
 'owner cannot cut short the response window');
reset role;
update public.fk_purchase_process set confirmation_deadline=now()-interval '1 minute' where cooperation_id=:'cid';
set local role authenticated;
select fk_round_test.ok(fk_round_test.rejected(format(
 'select public.fk_reply_purchase_round(%L,%L,true,'''')',:'cid',:'r4')),'late reply is rejected');
select fk_round_test.ok(fk_round_test.rejected(format(
 'select public.fk_order_purchase_round(%L,%L,''EXT'',null,'''','''',null,null)',:'cid',:'r4'),'PENDING_CONFIRMATIONS'),
 'expiry does not convert an unanswered request into consent');
select set_config('request.jwt.claim.sub',:'second_buyer',true);
select fk_round_test.ok(fk_round_test.rejected(format(
 'select public.fk_reopen_purchase_round(%L,%L,now()+interval ''1 day'')',:'cid',:'r4'),'OWNER_REQUIRED'),
 'member cannot change the group');
select set_config('request.jwt.claim.sub',:'buyer',true);
select fk_round_test.ok(fk_round_test.rejected(format(
 'select public.fk_reopen_purchase_round(%L,%L,now()+interval ''1 day'')',:'cid',:'r3'),'VERSION_CONFLICT')
 and fk_round_test.rejected(format('select public.fk_reopen_purchase_round(%L,%L,now())',:'cid',:'r4'),'INVALID_DEADLINE'),
 'reopening requires the current token and a future deadline');
select count(*) as decisions from public.fk_cooperation_activity
 where cooperation_id=:'cid' and event_type='confirmation_changed' \gset
select public.fk_reopen_purchase_round(:'cid',:'r4',now()+interval '1 day','volume');
select fk_round_test.ok((select selection_reason='total' from public.fk_purchase_rounds where cooperation_id=:'cid' and round_number=2)
 and (select selection_reason is null from public.fk_purchase_rounds where cooperation_id=:'cid' and round_number=4)
 and (select selection_reason='volume' from public.fk_purchase_process where cooperation_id=:'cid'),
 'selection reason archived separately, never copied to another proposal');
select fk_round_test.ok((select count(*)=:'decisions' from public.fk_cooperation_activity
 where cooperation_id=:'cid' and event_type='confirmation_changed'),'subgroup proposal emits no buyer decisions');
select round_token as r5 from public.fk_purchase_process where cooperation_id=:'cid' and round_number=5
 and round_subset and round_size=1 and confirmation_deadline=now()+interval '1 day' \gset
select fk_round_test.ok((select reason='reopened' and confirmed_count=1 and pending_count=1
 and confirmed_quantity=5 and pledged_quantity=8 and unit_price=120
 from public.fk_purchase_rounds where cooperation_id=:'cid' and round_number=4),'expired totals stay visible');
select fk_round_test.ok((select count(*)=2 and sum(quantity)=8 and bool_and(
 (user_id=:'buyer' and quantity=3 and note='private-pledge') or
 (user_id=:'second_buyer' and quantity=5 and note='private-member'))
 from public.fk_purchase_commitments where cooperation_id=:'cid'),'original commitments stay intact');
select fk_round_test.ok(:'r5'<>:'r4' and (select count(*)=1 and bool_and(user_id=:'second_buyer' and quantity=5
 and decision='pending' and round_token=:'r5' and note='' and decided_at is null)
 from public.fk_purchase_confirmations where cooperation_id=:'cid'),'subgroup requires fresh explicit consent');
select fk_round_test.ok(fk_round_test.rejected(format(
 'select public.fk_reply_purchase_round(%L,%L,true,'''')',:'cid',:'r5')),'excluded owner cannot add a reply');
select set_config('request.jwt.claim.sub',:'second_buyer',true);
select fk_round_test.ok(fk_round_test.rejected(format(
 'select public.fk_reply_purchase_round(%L,%L,true,'''')',:'cid',:'r4')),'old tab cannot accept the new group');
select public.fk_reply_purchase_round(:'cid',:'r5',true,'private-final-reply');
select fk_round_test.ok(fk_round_test.rejected(format(
 'select public.fk_order_purchase_round(%L,%L,''EXT'',null,'''','''',null,null)',:'cid',:'r5')),
 'only the organizer records an external order');
select set_config('request.jwt.claim.sub',:'buyer',true);
select fk_round_test.ok(fk_round_test.rejected(format(
 'select public.fk_order_purchase_round(%L,%L,''EXT'',null,'''','''',null,null)',:'cid',:'r4'))
 and fk_round_test.rejected(format(
 'select public.fk_mark_purchase_ordered(%L,''EXT'',null,'''','''',null,null)',:'cid')),
 'stale and unversioned order actions fail even when the new group is ready');
select fk_round_test.ok(fk_round_test.rejected(format(
 'select public.fk_cancel_purchase_round(%L,%L,4,''confirming'',''stale attempt'')',:'cid',:'r4'),'VERSION_CONFLICT')
 and fk_round_test.rejected(format(
 'select public.fk_cancel_purchase_process(%L,''legacy attempt'')',:'cid'),'VERSION_CONFLICT'),
 'stale and unversioned cancellation cannot cancel a later round');
select public.fk_order_purchase_round(:'cid',:'r5','EXT-5',now()+interval '3 days','private-order',
 'Test point',now()+interval '4 days',now()+interval '4 days 2 hours');
select fk_round_test.ok((select stage='ordered' and external_order_reference='EXT-5' and ordered_at is not null
 and delivered_at is null and finished_at is null and not (to_jsonb(p) ?| array['paid','paid_at','payment_id'])
 from public.fk_purchase_process p where cooperation_id=:'cid'),'external order record does not assert payment or delivery');
select fk_round_test.ok((select reason='ordered' and round_size=1 and confirmed_count=1 and confirmed_quantity=5
 from public.fk_purchase_rounds where cooperation_id=:'cid' and round_number=5),'only fresh approvals count');
select public.fk_mark_purchase_delivered(:'cid','Received');
select fk_round_test.ok(fk_round_test.rejected(format(
 'select public.fk_mark_purchase_collected(%L,true,'''')',:'cid')),'excluded buyer cannot claim collection');
select set_config('request.jwt.claim.sub',:'second_buyer',true);
select public.fk_mark_purchase_collected(:'cid',true,'Collected five');
select set_config('request.jwt.claim.sub',:'buyer',true);
select public.fk_finish_purchase(:'cid','');
select fk_round_test.ok((select count(*)=5 and array_agg(unit_price order by round_number)=array[100,110,110,120,120]::numeric[]
 and array_agg(confirmed_quantity order by round_number)=array[3,8,3,5,5]::numeric[]
 from public.fk_purchase_rounds where cooperation_id=:'cid'),'delivery and closure preserve all previous prices and quantities');

-- Cancellation also closes an active round, without copying free text into the summary.
select public.fk_create_cooperation('purchase','Cancelled buy','Rounds test','Göteborg',3,'kg') as cancel_id \gset
select public.fk_set_purchase_commitment(:'cancel_id',3,'private-cancel-pledge');
select set_config('request.jwt.claim.sub',:'supplier',true);
select public.fk_save_purchase_offer(:'cancel_id',95,'SEK',3,3,'pickup',0,1,current_date+7,'private-pickup') as cancel_offer \gset
select set_config('request.jwt.claim.sub',:'buyer',true);
select public.fk_choose_purchase_offer(:'cancel_id',:'cancel_offer');
select public.fk_start_purchase_confirmation(:'cancel_id',now()+interval '1 day');
select public.fk_cancel_purchase_process(:'cancel_id','private-cancellation');
select fk_round_test.ok((select reason='cancelled' and round_number=1 and confirmed_count=0 and pending_count=1
 and pledged_quantity=3 and confirmed_quantity=0 from public.fk_purchase_rounds where cooperation_id=:'cancel_id'),
 'cancellation records pending commitments without making them approvals');
select fk_round_test.ok(not exists(select from public.fk_purchase_rounds r
 where cooperation_id in (:'cid',:'cancel_id') and (to_jsonb(r)::text like '%private-%'
 or to_jsonb(r)::text like '%'||:'buyer'||'%' or to_jsonb(r)::text like '%'||:'second_buyer'||'%'
 or to_jsonb(r)::text like '%'||:'supplier'||'%')),
 'summaries contain no user identities, offer notes, responses or cancellation text');

reset role;
rollback;
