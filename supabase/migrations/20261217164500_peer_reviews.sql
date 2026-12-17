-- One response per participant, role and transaction. Evidence is rechecked on read.
create table public.fk_peer_reviews(
 author_id uuid not null references auth.users on delete cascade,
 person_id uuid not null references auth.users on delete cascade,
 card_id uuid not null references public.fk_cooperations on delete cascade,
 context_id uuid not null,
 edition integer not null,
 role_key text not null check(role_key in ('organizer','supplier','host','lender','borrower')),
 verdict text not null check(verdict in ('yes','partial','no')),
 revision uuid not null default gen_random_uuid(),
 written_at timestamptz not null default now(),
 check(author_id<>person_id),
 primary key(author_id,context_id,edition,role_key)
);
create index fk_peer_subject_idx on public.fk_peer_reviews(person_id,role_key,author_id);
create index fk_peer_card_idx on public.fk_peer_reviews(card_id);
alter table public.fk_peer_reviews enable row level security;
revoke all on public.fk_peer_reviews from public,anon,authenticated;
grant select on public.fk_peer_reviews to authenticated;
create policy own_peer_reviews on public.fk_peer_reviews for select to authenticated
 using (author_id=(select auth.uid()) and (select folkoop_private.meeting_session_active()));

create view folkoop_private.peer_evidence as
 select c.id card_id,c.id context_id,0 edition,r.user_id author_id,v.person_id,v.role_key
 from public.fk_cooperations c
 join public.fk_purchase_process p on p.cooperation_id=c.id and p.stage='done'
 join public.fk_purchase_confirmations r on r.cooperation_id=c.id and r.decision='confirmed' and r.collected_at is not null
 left join public.fk_purchase_offer_choice choice on choice.cooperation_id=c.id
 left join public.fk_purchase_offers o on o.id=choice.offer_id and o.cooperation_id=c.id
 cross join lateral (values(c.owner_id,'organizer'),(o.provider_id,'supplier')) v(person_id,role_key)
 where c.kind='purchase' and c.status='done' and v.person_id<>r.user_id
 union all
 select c.id,c.id,t.version,a.user_id,c.owner_id,'host'
 from public.fk_cooperations c
 join public.fk_meeting_terms t on t.cooperation_id=c.id and t.ends_at<=now()
 join public.fk_meeting_responses a on a.cooperation_id=c.id and a.version=t.version and a.role='attendee' and a.confirmed
 join public.fk_meeting_outcomes m on m.cooperation_id=c.id and m.version=t.version and m.user_id=a.user_id and m.result='held'
 where c.kind='project' and c.status<>'cancelled' and a.user_id<>c.owner_id
 and exists(select from public.fk_meeting_outcomes other where other.cooperation_id=c.id and other.version=t.version and other.result='held' and other.user_id<>a.user_id)
 and not exists(select from public.fk_meeting_outcomes disputed where disputed.cooperation_id=c.id and disputed.version=t.version and disputed.result in ('not_held','postponed'))
 union all
 select r.resource_id,r.id,r.revision,v.author_id,v.person_id,v.role_key
 from public.fk_room_requests r
 join public.fk_cooperations x on x.id=r.resource_id and x.owner_id=r.resource_owner_id
 join public.fk_cooperations y on y.id=r.project_id and y.owner_id=r.requester_id
 cross join lateral (values(r.requester_id,r.resource_owner_id,'lender'),(r.resource_owner_id,r.requester_id,'borrower')) v(author_id,person_id,role_key)
 where r.state='agreed' and r.booking_unit='piece' and r.issued>0 and r.return_confirmed=r.issued
 and not r.owner_disputed and not r.requester_disputed and r.correction is null and v.author_id<>v.person_id;
revoke all on folkoop_private.peer_evidence from public,anon,authenticated;

create function public.fk_peer_options(p_card uuid)
returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('context',e.context_id,'edition',e.edition,'role',e.role_key,
 'person',e.person_id,'label',case when e.role_key='host' then t.starts_at::text else linked.title end,
 'verdict',v.verdict,'revision',v.revision) order by e.edition desc,e.role_key,e.context_id),'[]'::jsonb)
 from folkoop_private.peer_evidence e
 left join public.fk_peer_reviews v using(author_id,person_id,card_id,context_id,edition,role_key)
 left join public.fk_room_requests r on r.id=e.context_id and e.role_key in ('lender','borrower')
 left join public.fk_cooperations linked on linked.id=case when p_card=r.resource_id then r.project_id else r.resource_id end
 left join public.fk_meeting_terms t on e.role_key='host' and t.cooperation_id=e.card_id and t.version=e.edition
 where (e.card_id=p_card or r.project_id=p_card) and e.author_id=auth.uid()
 and folkoop_private.meeting_session_active() and not folkoop_private.is_blocked(e.person_id)
$$;

create function public.fk_peer_review(p_context uuid,p_edition integer,p_role text,p_person uuid,p_revision uuid,p_verdict text)
returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); card uuid; prev uuid; rev uuid;
begin
 if not folkoop_private.meeting_session_active() or uid=p_person then raise insufficient_privilege;end if;
 perform pg_advisory_xact_lock(hashtextextended('review:'||uid::text,0));
 select revision into prev from public.fk_peer_reviews where author_id=uid and context_id=p_context and edition=p_edition and role_key=p_role and person_id=p_person for update;
 if prev is distinct from p_revision then raise exception 'VERSION_CONFLICT';end if;
 if p_verdict is null then
  delete from public.fk_peer_reviews where author_id=uid and revision=prev;
  return null;
 end if;
 if p_verdict not in ('yes','partial','no') then raise exception 'INVALID_INPUT';end if;
 select card_id into card from folkoop_private.peer_evidence where context_id=p_context and edition=p_edition and role_key=p_role and author_id=uid and person_id=p_person;
 if not found or folkoop_private.is_blocked(p_person) then raise insufficient_privilege;end if;
 insert into public.fk_peer_reviews(author_id,person_id,card_id,context_id,edition,role_key,verdict)
 values(uid,p_person,card,p_context,p_edition,p_role,p_verdict)
 on conflict(author_id,context_id,edition,role_key) do update set verdict=excluded.verdict,revision=excluded.revision,written_at=excluded.written_at
 returning revision into rev;
 return rev;
end $$;

create function public.fk_peer_summary(p_person uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not folkoop_private.meeting_session_active() or folkoop_private.is_blocked(p_person) or not (
 p_person=auth.uid() or exists(select from public.fk_profiles where id=p_person and listed)
 or exists(select from public.fk_cooperations where owner_id=p_person and status<>'cancelled')
 or exists(select from public.fk_purchase_offers o where o.provider_id=p_person and folkoop_private.coop_member(o.cooperation_id))
 or exists(select from public.fk_room_requests r where r.requester_id=p_person and r.resource_owner_id=auth.uid())
 ) then return '{}'::jsonb;end if;
 return (
 with latest as (
 select distinct on (v.role_key,v.author_id) v.role_key,v.verdict
 from public.fk_peer_reviews v join folkoop_private.peer_evidence e using(author_id,person_id,card_id,context_id,edition,role_key)
 where v.person_id=p_person
 order by v.role_key,v.author_id,v.written_at desc,v.context_id,v.edition desc
 ), totals as (
 select role_key,count(*) n,count(*) filter(where verdict='yes') yes_count,count(*) filter(where verdict='partial') partial_count
 from latest group by role_key having count(*)>=3)
 select coalesce(jsonb_object_agg(role_key,jsonb_build_object('n',n,'yes',yes_count,'partial',partial_count)),'{}'::jsonb) from totals);
end $$;
revoke all on function public.fk_peer_options(uuid),public.fk_peer_review(uuid,integer,text,uuid,uuid,text),public.fk_peer_summary(uuid) from public,anon,authenticated;
grant execute on function public.fk_peer_options(uuid),public.fk_peer_review(uuid,integer,text,uuid,uuid,text),public.fk_peer_summary(uuid) to authenticated;
notify pgrst,'reload schema';
