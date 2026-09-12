import { z } from 'zod';
import { notifyFinanceChanged } from './finance-events';
import { supabase } from './supabase';

export type Card = {
  id: string;
  name: string;
  invoiceCents: number;
};

const cardColumns = 'id, name, invoice_cents' as const;

export const cardSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Informe o nome do cartão')
    .max(80, 'O nome pode ter no máximo 80 caracteres'),
  invoiceCents: z.number().int().min(0, 'Informe um valor válido'),
});

function mapRow(row: {
  id: string;
  name: string;
  invoice_cents: number;
}): Card {
  return {
    id: row.id,
    name: row.name,
    invoiceCents: row.invoice_cents,
  };
}

export async function listCards() {
  if (!supabase) {
    return { error: 'Supabase não está configurado.' };
  }

  const { data, error } = await supabase
    .from('cards')
    .select(cardColumns)
    .order('created_at', { ascending: true });

  if (error) {
    return { error: error.message };
  }

  return { data: (data ?? []).map(mapRow) };
}

export async function assertOwnCard(cardId: string) {
  if (!supabase) {
    return { error: 'Supabase não está configurado.' };
  }

  const { data, error } = await supabase
    .from('cards')
    .select('id')
    .eq('id', cardId)
    .maybeSingle();

  if (error) {
    return { error: error.message };
  }

  if (!data) {
    return { error: 'Cartão inválido.' };
  }

  return {};
}

export async function createCard(name: string, invoiceCents: number) {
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

  const { data, error } = await supabase
    .from('cards')
    .insert({
      user_id: user.id,
      name,
      invoice_cents: invoiceCents,
    })
    .select(cardColumns)
    .single();

  if (error) {
    return { error: error.message };
  }

  notifyFinanceChanged();

  return { data: mapRow(data) };
}

export async function updateCardInvoice(id: string, invoiceCents: number) {
  if (!supabase) {
    return { error: 'Supabase não está configurado.' };
  }

  const { data, error } = await supabase
    .from('cards')
    .update({ invoice_cents: invoiceCents })
    .eq('id', id)
    .select(cardColumns)
    .single();

  if (error) {
    return { error: error.message };
  }

  notifyFinanceChanged();

  return { data: mapRow(data) };
}

export async function deleteCard(id: string) {
  if (!supabase) {
    return { error: 'Supabase não está configurado.' };
  }

  const { error } = await supabase.from('cards').delete().eq('id', id);

  if (error) {
    return { error: error.message };
  }

  notifyFinanceChanged();

  return {};
}
