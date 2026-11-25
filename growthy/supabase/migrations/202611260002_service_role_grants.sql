-- The service-role client needs explicit table privileges for server-side persistence.
grant usage on schema public to service_role;
grant select, insert, update, delete on table public.sources, public.articles, public.agent_runs to service_role;
