-- Additive: preserves every historical subscriber, consent and unsubscribe token.
alter table public.subscribers add column suppressed_at timestamptz;
create table public.newsletter_deliveries (
  key text primary key,
  subscriber_id uuid not null references public.subscribers on delete cascade,
  kind text not null check(kind in ('confirmation','welcome')),
  token_hash text not null,
  status text not null default 'sending' check(status in ('queued','sending','accepted','failed','uncertain')),
  provider_message_id text,
  error_code text,
  attempt_count integer not null default 1,
  first_attempt_at timestamptz default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index newsletter_one_welcome on public.newsletter_deliveries(subscriber_id) where kind='welcome';
create index newsletter_delivery_created on public.newsletter_deliveries(created_at desc);
alter table public.newsletter_deliveries enable row level security;
revoke all on public.newsletter_deliveries from public,anon,authenticated;
grant select,insert,update on public.newsletter_deliveries to service_role;

create or replace function public.request_resubscription(address text,verify_hash text,unsubscribe_hash text,policy text) returns uuid
language plpgsql security definer set search_path=public as $$
declare s subscribers; begin
 perform pg_advisory_xact_lock(hashtextextended(address,0));
 select * into s from subscribers where email=address for update;
 if found and (s.suppressed_at is not null or exists(select 1 from audit_logs where action='suppress' and resource='subscribers' and resource_id=s.id::text)) then return null; end if;
 if found and s.status='unsubscribed' then
  update subscribers set status='pending',last_requested_at=null,updated_at=now() where id=s.id;
  -- Invalidate old confirmation links but retain tokens and consent history.
  update newsletter_tokens set expires_at=now()-interval '1 second' where subscriber_id=s.id and kind='verify';
 end if;
 return request_subscription(address,verify_hash,unsubscribe_hash,policy);
end $$;

create or replace function public.start_newsletter_delivery(verify_hash text) returns void
language plpgsql security definer set search_path=public as $$
begin
 insert into newsletter_deliveries(key,subscriber_id,kind,token_hash)
 select 'verify-'||hash,subscriber_id,'confirmation',hash from newsletter_tokens where hash=verify_hash and kind='verify'
 on conflict(key) do nothing;
 if not found then raise exception 'Delivery already exists or token missing'; end if;
end $$;

create or replace function public.record_newsletter_delivery(delivery_key text,delivery_status text,message_id text,safe_error text) returns void
language plpgsql security definer set search_path=public as $$
begin
 if delivery_status not in ('accepted','failed','uncertain') then raise exception 'Invalid delivery status'; end if;
 if delivery_status='accepted' and coalesce(length(message_id),0)=0 then raise exception 'Provider message ID required'; end if;
 if safe_error is not null and safe_error !~ '^[a-z0-9_]{1,80}$' then raise exception 'Unsafe error code'; end if;
 update newsletter_deliveries set status=delivery_status,provider_message_id=message_id,error_code=safe_error,updated_at=now()
 where key=delivery_key and status <> 'accepted';
end $$;

create or replace function public.claim_newsletter_welcome(verify_hash text,unsubscribe_hash text) returns table(email text,key text)
language plpgsql security definer set search_path=public as $$
declare s subscribers; t newsletter_tokens; d newsletter_deliveries; k text; begin
 select * into t from newsletter_tokens where hash=verify_hash and kind='verify' and used_at is not null;
 if not found then return; end if;
 select * into s from subscribers where id=t.subscriber_id for update;
 if s.status <> 'subscribed' or s.suppressed_at is not null then return; end if;
 k := 'welcome-'||s.id::text;
 select * into d from newsletter_deliveries where newsletter_deliveries.key=k for update;
 if found then
  -- Resend retains idempotency keys for 24h. Never retry an ambiguous send beyond 23h.
  if d.status='accepted' or d.first_attempt_at < now()-interval '23 hours' or (d.status='sending' and d.updated_at > now()-interval '1 minute') then return; end if;
  if d.token_hash <> verify_hash then return; end if;
  update newsletter_deliveries set status='sending',attempt_count=attempt_count+1,first_attempt_at=coalesce(first_attempt_at,now()),updated_at=now() where newsletter_deliveries.key=k;
 else
  insert into newsletter_deliveries(key,subscriber_id,kind,token_hash) values(k,s.id,'welcome',verify_hash);
 end if;
 insert into newsletter_tokens(hash,subscriber_id,kind) values(unsubscribe_hash,s.id,'unsubscribe') on conflict(hash) do nothing;
 return query select s.email,k;
end $$;

-- Administrative suppression remains stronger than a visitor's rejoin request.
create function public.mark_newsletter_suppressed() returns trigger language plpgsql set search_path=public as $$
begin
 if new.action='suppress' and new.resource='subscribers' then
  update subscribers set suppressed_at=now() where id::text=new.resource_id;
 end if;
 return new;
end $$;
create trigger newsletter_admin_suppression after insert on public.audit_logs for each row execute function public.mark_newsletter_suppressed();

revoke execute on function public.request_resubscription(text,text,text,text),public.start_newsletter_delivery(text),public.record_newsletter_delivery(text,text,text,text),public.claim_newsletter_welcome(text,text),public.mark_newsletter_suppressed() from public,anon,authenticated;
grant execute on function public.request_resubscription(text,text,text,text),public.start_newsletter_delivery(text),public.record_newsletter_delivery(text,text,text,text),public.claim_newsletter_welcome(text,text) to service_role;

-- Atomically queue the welcome with successful confirmation.
create or replace function public.verify_subscription(token_hash text) returns boolean language plpgsql security definer set search_path=public as $$
declare t newsletter_tokens; s subscribers; begin
 select * into t from newsletter_tokens where hash=token_hash and kind='verify' for update;
 if not found then return false; end if;
 select * into s from subscribers where id=t.subscriber_id for update;
 if s.status='unsubscribed' then return false; end if;
 if t.used_at is not null then return s.status='subscribed'; end if;
 if t.expires_at<now() then return false; end if;
 update newsletter_tokens set used_at=now() where hash=token_hash;
 update subscribers set status='subscribed',verified_at=now(),updated_at=now() where id=t.subscriber_id;
 insert into newsletter_deliveries(key,subscriber_id,kind,token_hash,status,attempt_count,first_attempt_at) values('welcome-'||t.subscriber_id::text,t.subscriber_id,'welcome',token_hash,'queued',0,null) on conflict(key) do update set token_hash=excluded.token_hash,updated_at=now() where newsletter_deliveries.status='queued' and newsletter_deliveries.attempt_count=0;
 return true;
end $$;
