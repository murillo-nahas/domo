import { z } from 'zod';
import { assertOwnCard } from './cards';
import type { RecurringKind } from './database.types';
import { notifyFinanceChanged } from './finance-events';
import { supabase } from './supabase';

export type RecurringItem = {
  id: string;
  kind: RecurringKind;
  name: string;
  monthlyCents: number;
  sortOrder: number;
  cardId?: string;
};

const recurringColumns =
  'id, kind, name, monthly_cents, sort_order, card_id' as const;

export const recurringItemSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Informe um nome')
    .max(80, 'O nome pode ter no máximo 80 caracteres'),
  monthlyCents: z.number().int().positive('Informe um valor maior que zero'),
});

function mapRow(row: {
  id: string;
  kind: RecurringKind;
  name: string;
  monthly_cents: number;
  sort_order: number;
  card_id: string | null;
}): RecurringItem {
  return {
    id: row.id,
    kind: row.kind,
    name: row.name,
    monthlyCents: row.monthly_cents,
    sortOrder: row.sort_order,
    cardId: row.card_id ?? undefined,
  };
}

export async function listRecurring() {
  if (!supabase) {
    return { error: 'Supabase não está configurado.' };
  }

  const { data, error } = await supabase
    .from('recurring_items')
    .select(recurringColumns)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) {
    return { error: error.message };
  }

  return { data: (data ?? []).map(mapRow) };
}

export async function createRecurring(
  kind: RecurringKind,
  name: string,
  monthlyCents: number,
  cardId?: string,
) {
  if (!supabase) {
    return { error: 'Supabase não está configurado.' };
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { error: 'Sessão expirada. Entre de novo.' };
  }

  const { data: existing, error: orderError } = await supabase
    .from('recurring_items')
    .select('sort_order')
    .eq('user_id', user.id)
    .eq('kind', kind)
    .order('sort_order', { ascending: false })
    .limit(1);

  if (orderError) {
    return { error: orderError.message };
  }

  if (cardId) {
    const owned = await assertOwnCard(cardId);

    if (owned.error) {
      return { error: owned.error };
    }
  }

  const sortOrder = (existing?.[0]?.sort_order ?? -1) + 1;

  const { data, error } = await supabase
    .from('recurring_items')
    .insert({
      user_id: user.id,
      kind,
      name,
      monthly_cents: monthlyCents,
      sort_order: sortOrder,
      card_id: cardId ?? null,
    })
    .select(recurringColumns)
    .single();

  if (error) {
    return { error: error.message };
  }

  notifyFinanceChanged();

  return { data: mapRow(data) };
}

export async function updateRecurringAmount(id: string, monthlyCents: number) {
  if (!supabase) {
    return { error: 'Supabase não está configurado.' };
  }

  const { data, error } = await supabase
    .from('recurring_items')
    .update({ monthly_cents: monthlyCents })
    .eq('id', id)
    .select(recurringColumns)
    .single();

  if (error) {
    return { error: error.message };
  }

  notifyFinanceChanged();

  return { data: mapRow(data) };
}

export async function deleteRecurring(id: string) {
  if (!supabase) {
    return { error: 'Supabase não está configurado.' };
  }

  const { error } = await supabase
    .from('recurring_items')
    .delete()
    .eq('id', id);

  if (error) {
    return { error: error.message };
  }

  notifyFinanceChanged();

  return {};
}
