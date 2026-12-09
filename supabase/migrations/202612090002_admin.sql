create or replace function public.admin_save_record(actor_id uuid,table_name text,record_data jsonb) returns void language plpgsql security definer set search_path=public as $$
declare rid uuid; begin
 if not exists(select 1 from profiles where id=actor_id and role='admin') then raise exception 'Forbidden'; end if;
 if table_name not in ('partners','services','competitions','testimonials','utilities','site_settings','jurisdiction_warnings') then raise exception 'Invalid table'; end if;
 rid=coalesce((record_data->>'id')::uuid,gen_random_uuid());
 execute format('insert into %I(id,slug,title,description,status,data) values($1,$2,$3,$4,$5,$6) on conflict(id) do update set slug=excluded.slug,title=excluded.title,description=excluded.description,status=excluded.status,data=excluded.data,updated_at=now()',table_name) using rid,record_data->>'slug',record_data->>'title',record_data->>'description',record_data->>'status',record_data->'data';
 insert into audit_logs(actor,action,resource,resource_id) values(actor_id,'save',table_name,rid::text);
end $$;
create or replace function public.admin_delete_record(actor_id uuid,table_name text,record_id uuid) returns void language plpgsql security definer set search_path=public as $$ begin
 if not exists(select 1 from profiles where id=actor_id and role='admin') then raise exception 'Forbidden'; end if;
 if table_name not in ('partners','services','competitions','testimonials','utilities','site_settings','jurisdiction_warnings') then raise exception 'Invalid table'; end if;
 execute format('delete from %I where id=$1',table_name) using record_id;
 insert into audit_logs(actor,action,resource,resource_id) values(actor_id,'delete',table_name,record_id::text);
end $$;
create or replace function public.admin_suppress_subscriber(actor_id uuid,subscriber uuid) returns void language plpgsql security definer set search_path=public as $$ begin
 if not exists(select 1 from profiles where id=actor_id and role='admin') then raise exception 'Forbidden'; end if;
 update subscribers set status='unsubscribed',updated_at=now() where id=subscriber;
 insert into consent_records(subscriber_id,policy_version,source,granted) values(subscriber,'admin-suppression','admin',false);
 insert into audit_logs(actor,action,resource,resource_id) values(actor_id,'suppress','subscribers',subscriber::text);
end $$;
revoke execute on function public.admin_save_record(uuid,text,jsonb),public.admin_delete_record(uuid,text,uuid),public.admin_suppress_subscriber(uuid,uuid) from public,anon,authenticated;
grant execute on function public.admin_save_record(uuid,text,jsonb),public.admin_delete_record(uuid,text,uuid),public.admin_suppress_subscriber(uuid,uuid) to service_role;
