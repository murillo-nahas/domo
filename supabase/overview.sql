alter table public.profiles
  add column if not exists reserve_cents integer not null default 0;

alter table public.profiles
  add column if not exists reserve_goal_cents integer not null default 0;

revoke all on table public.profiles from authenticated;
grant select on table public.profiles to authenticated;
grant update (name, salary_cents, reserve_goal_cents)
  on table public.profiles to authenticated;

create table if not exists public.income_months (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  year integer not null check (year >= 2000 and year <= 2100),
  month integer not null check (month >= 1 and month <= 12),
  amount_cents integer not null default 0 check (amount_cents >= 0),
  created_at timestamptz not null default now(),
  unique (user_id, year, month)
);

alter table public.income_months enable row level security;

revoke all on table public.income_months from anon, public, authenticated;

drop policy if exists income_months_select_own on public.income_months;
drop policy if exists income_months_insert_own on public.income_months;
drop policy if exists income_months_update_own on public.income_months;
drop policy if exists income_months_delete_own on public.income_months;

create policy income_months_select_own
  on public.income_months
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy income_months_insert_own
  on public.income_months
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy income_months_update_own
  on public.income_months
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy income_months_delete_own
  on public.income_months
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, delete on table public.income_months to authenticated;
grant update (amount_cents) on table public.income_months to authenticated;
