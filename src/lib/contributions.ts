import { emptyYearIncome, type IncomeMonth } from './income';
import { supabase } from './supabase';
import { upsertYearMonthAmount } from './year-months';

export type ContributionMonth = IncomeMonth;

export function emptyYearContributions() {
  return emptyYearIncome();
}

export function sumContributions(months: ContributionMonth[]) {
  return months.reduce((total, item) => total + item.amountCents, 0);
}

export function contributionAverage(months: ContributionMonth[]) {
  const filled = months.filter((item) => item.amountCents > 0);

  if (filled.length === 0) {
    return 0;
  }

  return Math.round(sumContributions(filled) / filled.length);
}

export async function listContributionMonths(year: number) {
  if (!supabase) {
    return { error: 'Supabase não está configurado.' };
  }

  const { data, error } = await supabase
    .from('contribution_months')
    .select('month, amount_cents')
    .eq('year', year);

  if (error) {
    return { error: error.message };
  }

  const months = emptyYearContributions();

  for (const row of data ?? []) {
    const slot = months[row.month - 1];

    if (slot) {
      slot.amountCents = row.amount_cents;
    }
  }

  return { data: months };
}

export async function upsertContributionMonth(
  year: number,
  month: number,
  amountCents: number,
) {
  return upsertYearMonthAmount('contribution_months', year, month, amountCents);
}
