import { z } from 'zod';
import { assertOwnCard } from './cards';
import { addMonths, formatMonthYear } from './dates';
import type { ChargeKind } from './database.types';
import { notifyFinanceChanged } from './finance-events';
import { supabase } from './supabase';

export type { ChargeKind };

export type Installment = {
  id: string;
  name: string;
  installmentCents: number;
  currentInstallment: number;
  totalInstallments: number;
  charge: ChargeKind;
  cardId?: string;
};

const installmentColumns =
  'id, name, installment_cents, current_installment, total_installments, charge, card_id' as const;

export const installmentSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Informe uma descrição')
      .max(80, 'A descrição pode ter no máximo 80 caracteres'),
    installmentCents: z
      .number()
      .int()
      .positive('Informe um valor maior que zero'),
    currentInstallment: z.number().int().min(1, 'Informe a parcela atual'),
    totalInstallments: z.number().int().min(1, 'Informe o total de parcelas'),
    charge: z.enum(['card', 'pix']),
    cardId: z.string().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.currentInstallment > value.totalInstallments) {
      ctx.addIssue({
        code: 'custom',
        path: ['currentInstallment'],
        message: 'A parcela atual não pode passar do total',
      });
    }

    if (value.charge === 'card' && !value.cardId) {
      ctx.addIssue({
        code: 'custom',
        path: ['cardId'],
        message: 'Escolha um cartão',
      });
    }
  });

function mapRow(row: {
  id: string;
  name: string;
  installment_cents: number;
  current_installment: number;
  total_installments: number;
  charge: ChargeKind;
  card_id: string | null;
}): Installment {
  return {
    id: row.id,
    name: row.name,
    installmentCents: row.installment_cents,
    currentInstallment: row.current_installment,
    totalInstallments: row.total_installments,
    charge: row.charge,
    cardId: row.card_id ?? undefined,
  };
}

export function remainingCount(item: Installment) {
  return Math.max(item.totalInstallments - item.currentInstallment, 0);
}

export function remainingBalance(item: Installment) {
  return remainingCount(item) * item.installmentCents;
}

export function installmentEndsOn(item: Installment, from = new Date()) {
  const left = remainingCount(item);

  return formatMonthYear(addMonths(from, left <= 0 ? 0 : left - 1));
}

export function progressPercent(item: Installment) {
  if (item.totalInstallments <= 0) {
    return 0;
  }

  return Math.min(
    100,
    Math.round((item.currentInstallment / item.totalInstallments) * 100),
  );
}

export async function listInstallments() {
  if (!supabase) {
    return { error: 'Supabase não está configurado.' };
  }

  const { data, error } = await supabase
    .from('installments')
    .select(installmentColumns)
    .order('created_at', { ascending: true });

  if (error) {
    return { error: error.message };
  }

  return { data: (data ?? []).map(mapRow) };
}

export async function createInstallment(input: {
  name: string;
  installmentCents: number;
  currentInstallment: number;
  totalInstallments: number;
  charge: ChargeKind;
  cardId?: string;
}) {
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

  const cardId = input.charge === 'card' ? input.cardId : undefined;

  if (cardId) {
    const owned = await assertOwnCard(cardId);

    if (owned.error) {
      return { error: owned.error };
    }
  }

  const { data, error } = await supabase
    .from('installments')
    .insert({
      user_id: user.id,
      name: input.name,
      installment_cents: input.installmentCents,
      current_installment: input.currentInstallment,
      total_installments: input.totalInstallments,
      charge: input.charge,
      card_id: cardId ?? null,
    })
    .select(installmentColumns)
    .single();

  if (error) {
    return { error: error.message };
  }

  notifyFinanceChanged();

  return { data: mapRow(data) };
}

export async function updateInstallmentAmount(
  id: string,
  installmentCents: number,
) {
  if (!supabase) {
    return { error: 'Supabase não está configurado.' };
  }

  const { data, error } = await supabase
    .from('installments')
    .update({ installment_cents: installmentCents })
    .eq('id', id)
    .select(installmentColumns)
    .single();

  if (error) {
    return { error: error.message };
  }

  notifyFinanceChanged();

  return { data: mapRow(data) };
}

export async function deleteInstallment(id: string) {
  if (!supabase) {
    return { error: 'Supabase não está configurado.' };
  }

  const { error } = await supabase.from('installments').delete().eq('id', id);

  if (error) {
    return { error: error.message };
  }

  notifyFinanceChanged();

  return {};
}
