create table if not exists public.spin_login_attempts (
  client_key text primary key,
  failures integer not null default 0,
  expires_at timestamptz not null
);

alter table public.spin_login_attempts enable row level security;
revoke all on public.spin_login_attempts from public, anon, authenticated;

create or replace function public.spin_check_login_attempt(p_client_key text, p_password_ok boolean)
returns table (allowed boolean, remaining integer, retry_after integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  attempts public.spin_login_attempts%rowtype;
  now_at timestamptz;
begin
  insert into public.spin_login_attempts (client_key, expires_at)
  values (p_client_key, clock_timestamp())
  on conflict (client_key) do nothing;

  select * into strict attempts
  from public.spin_login_attempts
  where client_key = p_client_key
  for update;
  now_at := clock_timestamp();

  if attempts.expires_at <= now_at then
    attempts.failures := 0;
    attempts.expires_at := now_at + interval '5 minutes';
  end if;

  if attempts.failures >= 3 then
    return query select false, 0, ceil(extract(epoch from attempts.expires_at - now_at))::integer;
    return;
  end if;

  if p_password_ok then
    update public.spin_login_attempts set failures = 0, expires_at = now_at
    where client_key = p_client_key;
    return query select true, 3, 0;
    return;
  end if;

  attempts.failures := attempts.failures + 1;
  if attempts.failures = 3 then
    attempts.expires_at := now_at + interval '5 minutes';
  end if;

  update public.spin_login_attempts
  set failures = attempts.failures, expires_at = attempts.expires_at
  where client_key = p_client_key;
  return query select false, 3 - attempts.failures, case when attempts.failures = 3 then 300 else 0 end;
end;
$$;

revoke all on function public.spin_check_login_attempt(text, boolean) from public, anon, authenticated;
grant execute on function public.spin_check_login_attempt(text, boolean) to service_role;
