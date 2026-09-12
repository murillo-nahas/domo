import { supabase } from './supabase';

type YearMonthTable = 'income_months' | 'contribution_months';

export async function upsertYearMonthAmount(
  table: YearMonthTable,
  year: number,
  month: number,
  amountCents: number,
) {
  if (!Number.isInteger(amountCents) || amountCents < 0) {
    return { error: 'Informe um valor válido' };
  }

  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    return { error: 'Informe um valor válido' };
  }

  if (!Number.isInteger(month) || month < 1 || month > 12) {
    return { error: 'Informe um valor válido' };
  }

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

  const { data: existing, error: existingError } = await supabase
    .from(table)
    .select('id')
    .eq('user_id', user.id)
    .eq('year', year)
    .eq('month', month)
    .maybeSingle();

  if (existingError) {
    return { error: existingError.message };
  }

  const query = existing
    ? supabase
        .from(table)
        .update({ amount_cents: amountCents })
        .eq('id', existing.id)
    : supabase.from(table).insert({
        user_id: user.id,
        year,
        month,
        amount_cents: amountCents,
      });

  const { data, error } = await query.select('month, amount_cents').single();

  if (error) {
    return { error: error.message };
  }

  return {
    data: { month: data.month, amountCents: data.amount_cents },
  };
}
