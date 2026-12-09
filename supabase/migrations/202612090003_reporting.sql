create or replace function public.referral_totals() returns table(partner text,country text,month text,clicks bigint) language sql security definer set search_path=public as $$ select partner_slug,country,to_char(date_trunc('month',created_at),'YYYY-MM'),count(*) from affiliate_events group by 1,2,3 order by 3 desc,1,2 $$;
revoke execute on function public.referral_totals() from public,anon,authenticated;
grant execute on function public.referral_totals() to service_role;
