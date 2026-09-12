import { listCards, type Card } from './cards';
import { listContributionMonths, sumContributions } from './contributions';
import { listIncomeMonths, type IncomeMonth } from './income';
import {
  remainingCount,
  listInstallments,
  type Installment,
} from './installments';
import { getProfileMoney, type ProfileMoney } from './profile';
import { listRecurring, type RecurringItem } from './recurring';

export type OverviewData = {
  profile: ProfileMoney;
  cards: Card[];
  installments: Installment[];
  recurring: RecurringItem[];
  income: IncomeMonth[];
  year: number;
};

export type OverviewTotals = {
  salaryCents: number;
  reserveCents: number;
  reserveGoalCents: number;
  cardsCents: number;
  pixCents: number;
  cardInstallmentCents: number;
  fixedCents: number;
  outgoingCents: number;
  netCents: number;
  committedPercent?: number;
  reserveMonths?: number;
  reserveMissingCents: number;
  reserveProgressPercent?: number;
};

export function computeOverview(
  profile: ProfileMoney,
  cards: Card[],
  installments: Installment[],
  recurring: RecurringItem[],
): OverviewTotals {
  const cardsCents = cards.reduce(
    (total, card) => total + card.invoiceCents,
    0,
  );
  const pixCents = installments
    .filter((item) => item.charge === 'pix')
    .reduce((total, item) => total + item.installmentCents, 0);
  const cardInstallmentCents = installments
    .filter((item) => item.charge === 'card')
    .reduce((total, item) => total + item.installmentCents, 0);
  const fixedCents = recurring
    .filter((item) => item.kind === 'fixed')
    .reduce((total, item) => total + item.monthlyCents, 0);
  const outgoingCents = cardsCents + pixCents + fixedCents;
  const netCents = profile.salaryCents - outgoingCents;
  const reserveMissingCents = Math.max(
    profile.reserveGoalCents - profile.reserveCents,
    0,
  );

  return {
    salaryCents: profile.salaryCents,
    reserveCents: profile.reserveCents,
    reserveGoalCents: profile.reserveGoalCents,
    cardsCents,
    pixCents,
    cardInstallmentCents,
    fixedCents,
    outgoingCents,
    netCents,
    committedPercent:
      profile.salaryCents > 0
        ? Math.round((outgoingCents / profile.salaryCents) * 100)
        : undefined,
    reserveMonths:
      netCents > 0 && reserveMissingCents > 0
        ? Math.ceil(reserveMissingCents / netCents)
        : undefined,
    reserveMissingCents,
    reserveProgressPercent:
      profile.reserveGoalCents > 0
        ? Math.min(
            100,
            Math.round((profile.reserveCents / profile.reserveGoalCents) * 100),
          )
        : undefined,
  };
}

export function endingInstallments(items: Installment[], limit = 3) {
  return [...items]
    .sort((left, right) => {
      const byLeft = remainingCount(left) - remainingCount(right);

      if (byLeft !== 0) {
        return byLeft;
      }

      return left.name.localeCompare(right.name, 'pt-BR');
    })
    .slice(0, limit);
}

export function percentOf(part: number, whole: number) {
  if (whole <= 0) {
    return 0;
  }

  return Math.round((part / whole) * 100);
}

export async function loadOverview() {
  const year = new Date().getFullYear();
  const [profile, cards, installments, recurring, income, contributions] =
    await Promise.all([
      getProfileMoney(),
      listCards(),
      listInstallments(),
      listRecurring(),
      listIncomeMonths(year),
      listContributionMonths(year),
    ]);

  const error =
    profile.error ??
    cards.error ??
    installments.error ??
    recurring.error ??
    income.error ??
    contributions.error;

  if (error) {
    return { error };
  }

  return {
    data: {
      profile: {
        salaryCents: profile.data?.salaryCents ?? 0,
        reserveCents: sumContributions(contributions.data ?? []),
        reserveGoalCents: profile.data?.reserveGoalCents ?? 0,
      },
      cards: cards.data ?? [],
      installments: installments.data ?? [],
      recurring: recurring.data ?? [],
      income: income.data ?? [],
      year,
    } satisfies OverviewData,
  };
}

export async function loadMonthLeftover() {
  const [profile, cards, installments, recurring] = await Promise.all([
    getProfileMoney(),
    listCards(),
    listInstallments(),
    listRecurring(),
  ]);

  const leftoverError =
    profile.error ?? cards.error ?? installments.error ?? recurring.error;

  if (leftoverError) {
    return { error: leftoverError };
  }

  const totals = computeOverview(
    {
      salaryCents: profile.data?.salaryCents ?? 0,
      reserveCents: 0,
      reserveGoalCents: 0,
    },
    cards.data ?? [],
    installments.data ?? [],
    recurring.data ?? [],
  );

  return { data: totals.netCents };
}
