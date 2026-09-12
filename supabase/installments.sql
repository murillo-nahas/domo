create table if not exists public.installments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  installment_cents integer not null check (installment_cents > 0),
  current_installment integer not null check (current_installment >= 1),
  total_installments integer not null check (total_installments >= 1),
  charge text not null check (charge in ('card', 'pix')),
  card_id uuid references public.cards (id) on delete set null,
  created_at timestamptz not null default now(),
  check (current_installment <= total_installments)
);

alter table public.installments enable row level security;

revoke all on table public.installments from anon, public, authenticated;

drop policy if exists installments_select_own on public.installments;
drop policy if exists installments_insert_own on public.installments;
drop policy if exists installments_update_own on public.installments;
drop policy if exists installments_delete_own on public.installments;

create policy installments_select_own
  on public.installments
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy installments_insert_own
  on public.installments
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy installments_update_own
  on public.installments
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy installments_delete_own
  on public.installments
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, delete on table public.installments to authenticated;
grant update (name, installment_cents, current_installment, total_installments, charge, card_id)
  on table public.installments to authenticated;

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

drop trigger if exists installments_own_card on public.installments;

create trigger installments_own_card
  before insert or update of card_id, user_id
  on public.installments
  for each row
  execute function public.ensure_own_card();

revoke all on function public.ensure_own_card() from public, anon, authenticated;
