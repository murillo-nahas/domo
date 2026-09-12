create table if not exists public.recurring_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('fixed', 'subscription')),
  name text not null,
  monthly_cents integer not null check (monthly_cents > 0),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.recurring_items enable row level security;

revoke all on table public.recurring_items from anon, public, authenticated;

drop policy if exists recurring_items_select_own on public.recurring_items;
drop policy if exists recurring_items_insert_own on public.recurring_items;
drop policy if exists recurring_items_update_own on public.recurring_items;
drop policy if exists recurring_items_delete_own on public.recurring_items;

create policy recurring_items_select_own
  on public.recurring_items
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy recurring_items_insert_own
  on public.recurring_items
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy recurring_items_update_own
  on public.recurring_items
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy recurring_items_delete_own
  on public.recurring_items
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, delete on table public.recurring_items to authenticated;
grant update (name, monthly_cents, sort_order) on table public.recurring_items to authenticated;
