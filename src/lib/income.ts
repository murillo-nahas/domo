import { supabase } from './supabase';
import { upsertYearMonthAmount } from './year-months';

export type IncomeMonth = {
  month: number;
  amountCents: number;
};

export function emptyYearIncome(): IncomeMonth[] {
  return Array.from({ length: 12 }, (_, index) => ({
    month: index + 1,
    amountCents: 0,
  }));
}

export async function listIncomeMonths(year: number) {
  if (!supabase) {
    return { error: 'Supabase não está configurado.' };
  }

  const { data, error } = await supabase
    .from('income_months')
    .select('month, amount_cents')
    .eq('year', year);

  if (error) {
    return { error: error.message };
  }

  const months = emptyYearIncome();

  for (const row of data ?? []) {
    const slot = months[row.month - 1];

    if (slot) {
      slot.amountCents = row.amount_cents;
    }
  }

  return { data: months };
}

export async function upsertIncomeMonth(
  year: number,
  month: number,
  amountCents: number,
) {
  return upsertYearMonthAmount('income_months', year, month, amountCents);
}
