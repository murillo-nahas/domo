create table if not exists public.contribution_months (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  year integer not null check (year >= 2000 and year <= 2100),
  month integer not null check (month >= 1 and month <= 12),
  amount_cents integer not null default 0 check (amount_cents >= 0),
  created_at timestamptz not null default now(),
  unique (user_id, year, month)
);

alter table public.contribution_months enable row level security;

revoke all on table public.contribution_months from anon, public, authenticated;

drop policy if exists contribution_months_select_own on public.contribution_months;
drop policy if exists contribution_months_insert_own on public.contribution_months;
drop policy if exists contribution_months_update_own on public.contribution_months;
drop policy if exists contribution_months_delete_own on public.contribution_months;

create policy contribution_months_select_own
  on public.contribution_months
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy contribution_months_insert_own
  on public.contribution_months
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy contribution_months_update_own
  on public.contribution_months
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy contribution_months_delete_own
  on public.contribution_months
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, delete on table public.contribution_months to authenticated;
grant update (amount_cents) on table public.contribution_months to authenticated;
