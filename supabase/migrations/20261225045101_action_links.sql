begin;
create schema folkoop_links;
revoke all on schema folkoop_links from public,anon,authenticated;
create table folkoop_links.action_links(
 cooperation uuid primary key references public.fk_cooperations(id) on delete cascade,
 token uuid unique not null default gen_random_uuid(),
 kind text not null check(kind in ('project','purchase')),
 headline text not null check(length(btrim(headline)) between 2 and 100),
 invitation text not null check(length(btrim(invitation)) between 2 and 400)
);
alter table folkoop_links.action_links enable row level security;
revoke all on folkoop_links.action_links from public,anon,authenticated;
-- A transaction-local capability, never a list endpoint. No grant on source rows.
grant usage on schema folkoop_links to anon,authenticated;
grant select on folkoop_links.action_links to anon,authenticated;
create policy action_by_token on folkoop_links.action_links for select to anon,authenticated
 using(token=nullif(current_setting('folkoop.action_token',true),'')::uuid);
create function public.fk_read_action(p_token uuid) returns jsonb
language plpgsql security invoker set search_path='' as $$
begin
 perform set_config('folkoop.action_token',p_token::text,true);
 return (select jsonb_build_object('id',cooperation,'kind',kind,'headline',headline,'invitation',invitation)
 from folkoop_links.action_links where token=p_token);
end $$;
create function public.fk_manage_action(p_id uuid,p_op text,p_expected uuid,p_headline text,p_invitation text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=folkoop_private.actor(); k text; item folkoop_links.action_links;
begin
 select kind into k from public.fk_cooperations where id=p_id and owner_id=uid
 and kind in ('project','purchase') and status in ('open','active') for update;
 if not found then raise exception 'FORBIDDEN'; end if;
 select * into item from folkoop_links.action_links where cooperation=p_id;
 if p_op='read' then return to_jsonb(item); end if;
 if item.token is distinct from p_expected then raise exception 'STALE'; end if;
 if p_op='revoke' then
  delete from folkoop_links.action_links where cooperation=p_id;
  return null;
 end if;
 if p_op is distinct from 'publish' then raise exception 'INVALID'; end if;
 insert into folkoop_links.action_links(cooperation,kind,headline,invitation)
 values(p_id,k,btrim(p_headline),btrim(p_invitation))
 on conflict(cooperation) do update set token=excluded.token,headline=excluded.headline,invitation=excluded.invitation
 returning * into item;
 return to_jsonb(item);
end $$;
create function folkoop_private.expire_action() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.status not in ('open','active') or new.owner_id<>old.owner_id or new.kind<>old.kind then
  delete from folkoop_links.action_links where cooperation=new.id;
 end if;
 return new;
end $$;
create trigger expire_action after update on public.fk_cooperations for each row execute function folkoop_private.expire_action();
revoke all on function folkoop_private.expire_action() from public,anon,authenticated;
revoke all on function public.fk_read_action(uuid),public.fk_manage_action(uuid,text,uuid,text,text) from public,anon,authenticated;
grant execute on function public.fk_read_action(uuid) to anon,authenticated;
grant execute on function public.fk_manage_action(uuid,text,uuid,text,text) to authenticated;
commit;
