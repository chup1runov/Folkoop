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
insert into auth.users values('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'),('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'),('cccccccc-cccc-4ccc-8ccc-cccccccccccc'),('dddddddd-dddd-4ddd-8ddd-dddddddddddd'),('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee');
insert into auth.sessions(id,user_id) select id,id from auth.users;
insert into folkoop_private.pilots(user_id) select id from auth.users;
do $$
declare a uuid; b uuid; c uuid; u uuid; p uuid:=gen_random_uuid(); m uuid:=gen_random_uuid(); x uuid:=gen_random_uuid(); o uuid:=gen_random_uuid(); r uuid:=gen_random_uuid(); rev uuid;
begin
 select min(id::text)::uuid into a from auth.users;
 select id into b from auth.users where id::text like 'bbbb%';
 select id into c from auth.users where id::text like 'cccc%';
 insert into public.fk_cooperations(id,owner_id,kind,title,status,target_quantity,unit) values
 (p,a,'purchase','Test fruit','done',3,'kg'),(m,a,'project','Test meetup','open',null,''),(x,b,'resource','Test tools','open',null,'');
 insert into public.fk_cooperation_members(cooperation_id,user_id,role)
 select k,id,case when id=a then 'owner' else 'member' end from auth.users cross join unnest(array[p,m]) k;

 insert into public.fk_purchase_offers(id,cooperation_id,provider_id,unit_price,currency,min_quantity,delivery_mode) values(o,p,b,10,'SEK',1,'pickup');
 insert into public.fk_purchase_offer_choice(cooperation_id,offer_id,selected_by) values(p,o,a);
 insert into public.fk_purchase_confirmations(cooperation_id,user_id,quantity,decision,decided_at,collected_at,round_token)
 select p,id,1,'confirmed',now(),now(),o from auth.users where id<>b;
 insert into public.fk_purchase_process(cooperation_id,stage) values(p,'done') on conflict(cooperation_id) do update set stage='done';
 update public.fk_purchase_process set round_number=1,round_token=o where cooperation_id=p;
 insert into public.fk_purchase_rounds(cooperation_id,round_number,reason,unit,unit_price,currency,min_quantity,price_tiers,round_size,confirmed_count,pending_count,declined_count,confirmed_quantity,pledged_quantity)
 values(p,1,'ordered','kg',10,'SEK',1,'[{"min_quantity":4,"unit_price":8.50}]',4,4,0,0,4,4);
 insert into public.fk_meeting_terms(cooperation_id,version,starts_at,ends_at,place,conditions,minimum_attendees,capacity,parent_updated_at)
 values(m,1,now()-interval '2 hours',now()-interval '1 hour','Test venue','Test conditions',2,6,now());
 insert into public.fk_meeting_responses(cooperation_id,version,user_id,role,confirmed) values(m,1,c,'attendee',true);
 insert into public.fk_meeting_outcomes(cooperation_id,version,user_id,result) values(m,1,c,'held'),(m,1,a,'held');
 insert into public.fk_resource_booking_policies(resource_id,revision,owner_id,unit,capacity,available_from,available_until,conditions)
 values(x,1,b,'piece',1,now()-interval '1 day',now()+interval '1 day','Test tools');
 insert into public.fk_room_requests(id,project_id,resource_id,requester_id,resource_owner_id,revision,state,agreed_at,starts_at,ends_at,people,note,booking_quantity,booking_unit,booking_policy_revision,issued,received,return_claimed,return_confirmed)
 values(r,m,x,a,b,1,'agreed',now(),now()-interval '2 hours',now()-interval '1 hour',1,'Test booking',1,'piece',1,1,1,1,1);
 insert into public.fk_resource_handoff_events(request_id,revision,booking_revision,actor_id,action,quantity,note,command,snapshot,created_at)
 values(r,1,1,a,'return',1,'Test return','{}','{}',now()-interval '1 hour');
 for u in select id from auth.users order by id desc loop
  set local role authenticated;
  perform set_config('request.jwt.claim.sub',u::text,true);
  perform set_config('request.jwt.claims',json_build_object('session_id',u,'sub',u)::text,true);
  perform feedback_test.ok(public.fk_trust_card(a) @> '{"purchases":1,"savings":{"SEK":4.5}}','one purchase, no personal savings');
  if u=a then
   perform feedback_test.ok(public.fk_my_benefits()->'monthly'->to_char(now() at time zone 'Europe/Stockholm','YYYY-MM')
    @> '{"saved":{"SEK":1.5},"people":3,"deals":1,"newcomers":3}','one order, three new people, own savings');
   perform feedback_test.ok(public.fk_my_benefits() @> '{"saved":{"SEK":1.5},"people":3,"received":1}','own discount and other buyers');
   perform public.fk_save_profile('QA owner','','',false);
   perform feedback_test.ok(public.fk_sync_cheers('{1,0,0,0,0,0}')->'fresh'='[1]','legacy device migration');
   perform feedback_test.ok(public.fk_sync_cheers('{0,0,0,0,0,0}')->'fresh'='[]','second device cannot reset history');
   perform feedback_test.ok(jsonb_array_length(public.fk_sync_cheers(null)->'cheers')=1,'history persists');
   perform public.fk_save_public_page(0,true,'{"name":"QA owner"}',array['name']);
   perform feedback_test.ok(public.fk_my_medals()->'counts'='[1,1,0,0,3,150]'::jsonb,'one order and three people');
   perform feedback_test.ok((select not content?'medals' from public.fk_public_pages where id=a),'private default');
   perform feedback_test.ok(feedback_test.rejected($q$select public.fk_save_medals('{0,1,2,3}','{}',1)$q$),'four');
   perform feedback_test.ok(feedback_test.rejected($q$select public.fk_save_medals('{0,0}','{}',1)$q$),'duplicate');
   perform feedback_test.ok(feedback_test.rejected($q$select public.fk_save_medals('{5}','{}',1)$q$),'unearned');
   perform public.fk_save_medals('{1,0}','{}',1);
   perform feedback_test.ok(feedback_test.rejected($q$select public.fk_save_medals('{}','{}',1)$q$),'stale');
   reset role;
   set local role anon;
   if (select content->'medals' from public.fk_public_pages where id=a) is distinct from '[{"id":1,"level":1},{"id":0,"level":1}]' then raise exception 'wrong public medals';end if;
   reset role;
   set local role authenticated;
   perform public.fk_save_medals('{}','{1,0}',1);
   perform feedback_test.ok((select not content?'medals' from public.fk_public_pages where id=a),'remove selection');
   perform public.fk_save_medals('{1,0}','{}',1);
   perform public.fk_save_public_page(1,false,'{}','{}');
   perform feedback_test.ok(not exists(select from public.fk_public_pages where id=a) and public.fk_my_medals()->'favorites'='[]','unpublish clears');
   perform feedback_test.ok(public.fk_trust_card(a) @> '{"timely":1,"returned":1}','exact deadline');
  end if;
  if u not in(a,b) then
   perform feedback_test.ok(jsonb_array_length(public.fk_peer_options(p))=2,'two roles');
   rev:=public.fk_peer_review(p,0,'organizer',a,null,'yes');
   perform public.fk_peer_review(p,0,'supplier',b,null,'partial');
   perform feedback_test.ok(feedback_test.rejected(format('select public.fk_peer_review(%L,0,''organizer'',%L,null,''no'')',p,a)),'stale');
   if u=c then
    perform feedback_test.ok(public.fk_peer_summary(a)#>>'{organizer,n}'='3','threshold');
    rev:=public.fk_peer_review(p,0,'organizer',a,rev,'no');
    perform feedback_test.ok(public.fk_peer_summary(a)#>>'{organizer,yes}'='2','edit');
    perform public.fk_peer_review(p,0,'organizer',a,rev,null);
    perform public.fk_peer_review(m,1,'host',a,null,'yes');
   end if;
   perform feedback_test.ok(public.fk_peer_summary(a)='{}','hidden');
  elsif u=b then
   perform feedback_test.ok(public.fk_peer_summary(b)#>>'{supplier,partial}'='3','supplier');
   perform public.fk_peer_review(r,1,'borrower',a,null,'yes');
  else
   perform feedback_test.ok(feedback_test.rejected(format('select public.fk_peer_review(%L,0,''organizer'',%L,null,''yes'')',p,a)),'self');
   perform public.fk_peer_review(r,1,'lender',b,null,'yes');
   perform feedback_test.ok((select count(*)=1 from public.fk_peer_reviews),'own only');
  end if;
  reset role;
 end loop;

 -- One unit-price change, four fractional shares including the organizer's.
 update public.fk_purchase_confirmations set quantity=1.01 where cooperation_id=p;
 update public.fk_purchase_rounds set confirmed_quantity=4.04,pledged_quantity=4.04 where cooperation_id=p;
 for u in select id from auth.users where id<>b loop
  set local role authenticated;
  perform set_config('request.jwt.claim.sub',u::text,true);
  perform set_config('request.jwt.claims',json_build_object('session_id',u,'sub',u)::text,true);
  perform feedback_test.ok(public.fk_my_benefits() @> '{"saved":{"SEK":1.51}}','own savings by rounded line');
  perform feedback_test.ok(public.fk_my_benefits()->'monthly'->to_char(now() at time zone 'Europe/Stockholm','YYYY-MM')
    @> '{"saved":{"SEK":1.51}}','monthly rounded line');
  perform feedback_test.ok(public.fk_trust_card(a) @> '{"savings":{"SEK":4.53}}','sum three other rounded shares');
  perform feedback_test.ok((public.fk_my_medals()#>>'{counts,5}')::bigint=151,'medals in ore');
  reset role;
 end loop;
 perform feedback_test.ok(folkoop_private.goods_saved_ore(.001,15,5)=1
  and folkoop_private.goods_saved_ore(.5,1.04,1.01)=1
  and folkoop_private.goods_saved_ore(1,10,10)=0
  and folkoop_private.goods_saved_ore(1000000000,1000000000,999999999.99)=1000000000
  and folkoop_private.goods_saved_ore(1,10,null) is null,'fractional and boundary examples');

 update public.fk_resource_handoff_events set created_at=now() where request_id=r;
 set local role authenticated;
 perform feedback_test.ok(public.fk_trust_card(a) @> '{"timely":0,"returned":1}','late');
 reset role;
 update public.fk_room_requests set owner_disputed=true where id=r;
 set local role authenticated;
 perform feedback_test.ok(public.fk_trust_card(a) @> '{"timely":0,"returned":0}','disputed');
 reset role;
 delete from public.fk_meeting_outcomes where cooperation_id=m and user_id=a;
 perform feedback_test.ok(not exists(select from folkoop_private.peer_evidence where context_id in(m,r)),'dispute or missing confirmation');
 perform feedback_test.ok(folkoop_private.medal_level(0,1)=1 and folkoop_private.medal_level(0,3)=2
  and folkoop_private.medal_level(0,10)=3 and folkoop_private.medal_level(0,25)=4
  and folkoop_private.medal_level(3,50)=4 and folkoop_private.medal_level(4,99)=3
  and folkoop_private.medal_level(5,99999)=0 and folkoop_private.medal_level(5,1000000)=4,'boundaries');
end $$;
rollback;
