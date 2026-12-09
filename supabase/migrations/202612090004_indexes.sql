create index consent_records_subscriber_created on public.consent_records(subscriber_id,created_at desc);
create index newsletter_tokens_expiry on public.newsletter_tokens(expires_at) where kind='verify';
create index rate_limits_expiry on public.rate_limits(expires_at);
do $$ declare t text; begin
 foreach t in array array['partners','services','competitions','testimonials','utilities','site_settings','jurisdiction_warnings'] loop
 execute format('create index %I on public.%I(status,created_at desc)',t||'_status_created',t);
 end loop;
end $$;
