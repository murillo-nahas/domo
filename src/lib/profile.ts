import { z } from 'zod';
import { notifyFinanceChanged } from './finance-events';
import { supabase } from './supabase';

export type ProfileMoney = {
  salaryCents: number;
  reserveCents: number;
  reserveGoalCents: number;
};

export const salarySchema = z.object({
  salaryCents: z.number().int().min(0, 'Informe um valor válido'),
});

function mapMoney(row: {
  salary_cents: number;
  reserve_cents: number;
  reserve_goal_cents: number;
}): ProfileMoney {
  return {
    salaryCents: row.salary_cents,
    reserveCents: row.reserve_cents,
    reserveGoalCents: row.reserve_goal_cents,
  };
}

export async function getSalaryCents() {
  const result = await getProfileMoney();

  if (result.error) {
    return { error: result.error };
  }

  return { data: result.data?.salaryCents ?? 0 };
}

export async function getProfileMoney() {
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
    .from('profiles')
    .select('salary_cents, reserve_cents, reserve_goal_cents')
    .eq('id', user.id)
    .maybeSingle();

  if (error) {
    return { error: error.message };
  }

  if (!data) {
    return {
      data: { salaryCents: 0, reserveCents: 0, reserveGoalCents: 0 },
    };
  }

  return { data: mapMoney(data) };
}

export async function updateSalaryCents(salaryCents: number) {
  const result = await updateProfileMoney({ salaryCents });

  if (result.error) {
    return { error: result.error };
  }

  return { data: result.data?.salaryCents };
}

export async function updateProfileMoney(
  patch: Partial<Pick<ProfileMoney, 'salaryCents' | 'reserveGoalCents'>>,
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

  const payload = {
    ...(patch.salaryCents !== undefined
      ? { salary_cents: patch.salaryCents }
      : {}),
    ...(patch.reserveGoalCents !== undefined
      ? { reserve_goal_cents: patch.reserveGoalCents }
      : {}),
  };

  const { data, error } = await supabase
    .from('profiles')
    .update(payload)
    .eq('id', user.id)
    .select('salary_cents, reserve_cents, reserve_goal_cents')
    .single();

  if (error) {
    return { error: error.message };
  }

  if (patch.salaryCents !== undefined) {
    notifyFinanceChanged();
  }

  return { data: mapMoney(data) };
}
