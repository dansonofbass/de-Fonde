create table public.profiles(id uuid primary key references auth.users(id) on delete cascade,role text not null check(role in ('admin','viewer')) default 'viewer',created_at timestamptz not null default now());
create table public.subscribers(id uuid primary key default gen_random_uuid(),email text not null unique check(email=lower(trim(email))),status text not null default 'pending' check(status in ('pending','subscribed','unsubscribed')),created_at timestamptz not null default now(),updated_at timestamptz not null default now(),last_requested_at timestamptz,verified_at timestamptz);
create index subscribers_status_created on public.subscribers(status,created_at desc);
create table public.consent_records(id uuid primary key default gen_random_uuid(),subscriber_id uuid not null references public.subscribers on delete cascade,policy_version text not null,source text not null default 'newsletter',granted boolean not null,created_at timestamptz not null default now());
create table public.newsletter_tokens(hash text primary key,subscriber_id uuid not null references public.subscribers on delete cascade,kind text not null check(kind in ('verify','unsubscribe')),expires_at timestamptz,used_at timestamptz,delivered boolean not null default false,created_at timestamptz not null default now());
create index newsletter_tokens_subscriber on public.newsletter_tokens(subscriber_id,kind);
create table public.rate_limits(key text primary key,hits int not null default 1,expires_at timestamptz not null);
create table public.audit_logs(id uuid primary key default gen_random_uuid(),actor uuid references auth.users,action text not null,resource text not null,resource_id text,created_at timestamptz not null default now());
create table public.partners(id uuid primary key default gen_random_uuid(),slug text not null unique,title text not null,description text not null default '',status text not null default 'draft' check(status in ('draft','published')),data jsonb not null default '{}',created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create table public.services(like public.partners including all);
create table public.competitions(like public.partners including all);
create table public.testimonials(like public.partners including all);
create table public.utilities(like public.partners including all);
create table public.site_settings(like public.partners including all);
create table public.jurisdiction_warnings(like public.partners including all);
create table public.affiliate_events(id bigint generated always as identity primary key,partner_slug text not null,country text not null check(length(country)=2),created_at timestamptz not null default now());
create index affiliate_events_aggregate on public.affiliate_events(partner_slug,created_at desc);
create index audit_logs_created on public.audit_logs(created_at desc);
do $$ declare t text; begin foreach t in array array['profiles','subscribers','consent_records','newsletter_tokens','rate_limits','audit_logs','partners','services','competitions','testimonials','utilities','site_settings','jurisdiction_warnings','affiliate_events'] loop execute format('alter table public.%I enable row level security',t); execute format('revoke all on public.%I from anon, authenticated',t); end loop; end $$;
-- No browser DB access. Every operation passes a server authorization boundary.
create or replace function public.consume_rate_limit(bucket_key text,max_hits int,window_seconds int) returns boolean language plpgsql security definer set search_path=public as $$
declare n int; begin
 insert into rate_limits(key,hits,expires_at) values(bucket_key,1,now()+make_interval(secs=>window_seconds)) on conflict(key) do update set hits=case when rate_limits.expires_at<now() then 1 else rate_limits.hits+1 end,expires_at=case when rate_limits.expires_at<now() then now()+make_interval(secs=>window_seconds) else rate_limits.expires_at end returning hits into n;
 delete from rate_limits where expires_at < now()-interval '1 day'; return n<=max_hits;
end $$;
create or replace function public.request_subscription(address text,verify_hash text,unsubscribe_hash text,policy text) returns uuid language plpgsql security definer set search_path=public as $$
declare s subscribers; begin
 perform pg_advisory_xact_lock(hashtextextended(address,0));
 select * into s from subscribers where email=address for update;
 if found and (s.status in ('subscribed','unsubscribed') or s.last_requested_at>now()-interval '10 minutes') then return null; end if;
 if s.id is null then insert into subscribers(email,last_requested_at) values(address,now()) returning * into s; else update subscribers set last_requested_at=now(),updated_at=now() where id=s.id; end if;
 delete from newsletter_tokens where subscriber_id=s.id and kind='verify';
 insert into newsletter_tokens(hash,subscriber_id,kind,expires_at) values(verify_hash,s.id,'verify',now()+interval '24 hours');
 insert into newsletter_tokens(hash,subscriber_id,kind) values(unsubscribe_hash,s.id,'unsubscribe');
 insert into consent_records(subscriber_id,policy_version,granted) values(s.id,policy,true);
 return s.id;
end $$;
create or replace function public.fail_delivery(token_hash text) returns void language plpgsql security definer set search_path=public as $$ begin
 update subscribers set last_requested_at=null where id=(select subscriber_id from newsletter_tokens where hash=token_hash and kind='verify' and not delivered);
 delete from newsletter_tokens where hash=token_hash and not delivered;
end $$;
create or replace function public.verify_subscription(token_hash text) returns boolean language plpgsql security definer set search_path=public as $$
declare t newsletter_tokens; s subscribers; begin
 select * into t from newsletter_tokens where hash=token_hash and kind='verify' for update;
 if not found then return false; end if;
 select * into s from subscribers where id=t.subscriber_id for update;
 if s.status='unsubscribed' then return false; end if;
 if t.used_at is not null then return s.status='subscribed'; end if;
 if t.expires_at<now() then return false; end if;
 update newsletter_tokens set used_at=now() where hash=token_hash;
 update subscribers set status='subscribed',verified_at=now(),updated_at=now() where id=t.subscriber_id;return true;
end $$;
create or replace function public.unsubscribe_subscription(token_hash text) returns boolean language plpgsql security definer set search_path=public as $$
declare t newsletter_tokens; begin
 select * into t from newsletter_tokens where hash=token_hash and kind='unsubscribe' for update;
 if not found then return false; end if;
 update subscribers set status='unsubscribed',updated_at=now() where id=t.subscriber_id;
 update newsletter_tokens set used_at=coalesce(used_at,now()) where hash=token_hash;
 insert into consent_records(subscriber_id,policy_version,granted) select t.subscriber_id,'unsubscribe',false where t.used_at is null;return true;
end $$;
-- Restrict every privileged function, including future default PUBLIC grants.
revoke execute on function public.consume_rate_limit(text,int,int),public.request_subscription(text,text,text,text),public.fail_delivery(text),public.verify_subscription(text),public.unsubscribe_subscription(text) from public,anon,authenticated;
grant execute on function public.consume_rate_limit(text,int,int),public.request_subscription(text,text,text,text),public.fail_delivery(text),public.verify_subscription(text),public.unsubscribe_subscription(text) to service_role;
grant select,insert,update,delete on public.profiles,public.subscribers,public.consent_records,public.newsletter_tokens,public.rate_limits,public.audit_logs,public.partners,public.services,public.competitions,public.testimonials,public.utilities,public.site_settings,public.jurisdiction_warnings,public.affiliate_events to service_role;
grant usage,select on sequence public.affiliate_events_id_seq to service_role;
