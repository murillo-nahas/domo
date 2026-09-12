alter table public.profiles
  add column if not exists salary_cents integer not null default 0;

create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  invoice_cents integer not null default 0 check (invoice_cents >= 0),
  created_at timestamptz not null default now()
);

alter table public.cards enable row level security;

revoke all on table public.cards from anon, public, authenticated;

drop policy if exists cards_select_own on public.cards;
drop policy if exists cards_insert_own on public.cards;
drop policy if exists cards_update_own on public.cards;
drop policy if exists cards_delete_own on public.cards;

create policy cards_select_own
  on public.cards
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy cards_insert_own
  on public.cards
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy cards_update_own
  on public.cards
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy cards_delete_own
  on public.cards
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, delete on table public.cards to authenticated;
grant update (name, invoice_cents) on table public.cards to authenticated;

do $$
begin
  if to_regclass('public.recurring_items') is null then
    raise notice 'recurring_items ainda não existe; rode supabase/recurring_items.sql e execute este arquivo de novo.';
    return;
  end if;

  alter table public.recurring_items
    add column if not exists card_id uuid references public.cards (id) on delete set null;

  grant update (name, monthly_cents, sort_order, card_id)
    on table public.recurring_items to authenticated;
end $$;

create or replace function public.ensure_own_card()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.card_id is null then
    return new;
  end if;

  if not exists (
    select 1
    from public.cards
    where id = new.card_id
      and user_id = new.user_id
  ) then
    raise exception 'card_id must belong to the same user';
  end if;

  return new;
end;
$$;

do $$
begin
  if to_regclass('public.recurring_items') is null then
    return;
  end if;

  execute 'drop trigger if exists recurring_items_own_card on public.recurring_items';
  execute $sql$
    create trigger recurring_items_own_card
      before insert or update of card_id, user_id
      on public.recurring_items
      for each row
      execute function public.ensure_own_card()
  $sql$;
end $$;

revoke all on function public.ensure_own_card() from public, anon, authenticated;
