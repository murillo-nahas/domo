import { useEffect, useMemo, useState } from 'react';
import { YearIncomeChart } from '../components/overview/year-income-chart';
import { PageHeader } from '../components/page-header';
import { AmountInput } from '../components/recurring/amount-input';
import {
  contributionAverage,
  listContributionMonths,
  sumContributions,
  upsertContributionMonth,
  type ContributionMonth,
} from '../lib/contributions';
import { monthNames } from '../lib/dates';
import { formatBRL } from '../lib/money';
import { getProfileMoney, updateProfileMoney } from '../lib/profile';

const firstRow = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
const secondRow = [10, 11, 12] as const;

export function Savings() {
  const year = new Date().getFullYear();
  const [goalCents, setGoalCents] = useState(0);
  const [months, setMonths] = useState<ContributionMonth[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState<string>();
  const [pending, setPending] = useState(false);

  const reserveCents = useMemo(() => sumContributions(months), [months]);
  const averageCents = useMemo(() => contributionAverage(months), [months]);
  const missingCents = Math.max(goalCents - reserveCents, 0);
  const progressPercent =
    goalCents > 0
      ? Math.min(100, Math.round((reserveCents / goalCents) * 100))
      : undefined;
  const paceMonths =
    averageCents > 0 && missingCents > 0
      ? Math.ceil(missingCents / averageCents)
      : undefined;

  useEffect(() => {
    void Promise.all([getProfileMoney(), listContributionMonths(year)]).then(
      ([profile, contributions]) => {
        if (profile.error) {
          setPageError(profile.error);
        } else {
          setGoalCents(profile.data?.reserveGoalCents ?? 0);
        }

        if (contributions.error) {
          setPageError((current) => current ?? contributions.error);
        } else {
          setMonths(contributions.data ?? []);
        }

        setLoading(false);
      },
    );
  }, [year]);

  async function saveGoal(cents: number) {
    setPending(true);

    const { data, error } = await updateProfileMoney({
      reserveGoalCents: cents,
    });

    setPending(false);

    if (error || !data) {
      setPageError(error ?? 'Não foi possível salvar a meta.');

      return false;
    }

    setGoalCents(data.reserveGoalCents);
    setPageError(undefined);

    return true;
  }

  async function saveMonth(month: number, amountCents: number) {
    setPending(true);

    const { data, error } = await upsertContributionMonth(
      year,
      month,
      amountCents,
    );

    setPending(false);

    if (error || !data) {
      setPageError(error ?? 'Não foi possível salvar o aporte.');

      return false;
    }

    setMonths((current) =>
      current.map((item) => (item.month === data.month ? data : item)),
    );
    setPageError(undefined);

    return true;
  }

  return (
    <main>
      <PageHeader
        title="Aportes e reserva"
        description="Quanto você guardou no ano"
      />
      {pageError ? (
        <p className="mt-4 text-sm text-danger">{pageError}</p>
      ) : undefined}
      {loading ? (
        <p className="mt-8 text-sm text-muted">Carregando…</p>
      ) : (
        <div className="mt-8 flex flex-col gap-5">
          <div className="grid items-start gap-5 lg:grid-cols-3">
            <section className="rounded-xl bg-accent p-4 text-white sm:p-6">
              <h2 className="text-sm font-medium text-white/80">
                Reserva de emergência
              </h2>
              <p className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                R$ {formatBRL(reserveCents)}
              </p>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/25">
                <div
                  className="h-full rounded-full bg-white"
                  style={{ width: `${progressPercent ?? 0}%` }}
                />
              </div>
              <p className="mt-3 text-sm text-white/80">
                {goalCents <= 0
                  ? 'Informe a meta da reserva.'
                  : `${progressPercent}% da meta de R$ ${formatBRL(goalCents)}`}
              </p>
            </section>
            <section className="rounded-xl border-2 border-accent bg-surface p-4 sm:p-6">
              <h2 className="text-sm font-medium text-muted">
                Meta da reserva
              </h2>
              <div className="mt-4 flex items-center gap-2">
                <span className="text-xl font-extrabold">R$</span>
                <AmountInput
                  key={`goal-${goalCents}`}
                  cents={goalCents}
                  minCents={0}
                  disabled={pending}
                  label="Meta da reserva"
                  className="h-11 min-w-0 w-full max-w-48 rounded-full bg-surface-muted px-4 text-right text-lg font-extrabold text-ink outline-none focus:ring-1 focus:ring-accent"
                  onCommit={saveGoal}
                />
              </div>
              <p className="mt-4 text-sm text-muted">
                Edite aqui para recalcular tudo
              </p>
            </section>
            <section className="rounded-xl border border-border bg-surface p-4 sm:p-6">
              <h2 className="text-sm font-medium text-muted">
                Média por mês aportado
              </h2>
              <p className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                R$ {formatBRL(averageCents)}
              </p>
              <p className="mt-3 text-sm text-muted">
                {goalCents <= 0
                  ? 'Informe a meta da reserva.'
                  : `Faltam R$ ${formatBRL(missingCents)} para a meta`}
              </p>
            </section>
            <section className="rounded-xl border border-border bg-surface p-4 sm:p-6">
              <h2 className="text-sm font-medium text-muted">No ritmo atual</h2>
              <p className="mt-3 text-2xl font-extrabold tracking-tight text-success sm:text-3xl">
                {paceMonths === undefined
                  ? '—'
                  : paceMonths === 1
                    ? '1 mês'
                    : `${paceMonths} meses`}
              </p>
              <p className="mt-3 text-sm text-muted">
                até bater a reserva completa
              </p>
            </section>
          </div>
          <section className="rounded-xl border border-border bg-surface p-4 sm:p-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <h2 className="text-base font-semibold text-muted">
                Aportes por mês
              </h2>
              <p className="text-sm text-muted">Clique no valor para editar</p>
            </div>
            <div className="mt-6">
              <YearIncomeChart
                values={months.map((item) => item.amountCents)}
                tone="success"
                label="Aportes por mês"
              />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6 xl:grid-cols-9">
              {firstRow.map((month) => (
                <MonthField
                  key={month}
                  year={year}
                  month={month}
                  cents={months[month - 1]?.amountCents ?? 0}
                  pending={pending}
                  onSave={saveMonth}
                />
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6 xl:grid-cols-9">
              {secondRow.map((month) => (
                <MonthField
                  key={month}
                  year={year}
                  month={month}
                  cents={months[month - 1]?.amountCents ?? 0}
                  pending={pending}
                  onSave={saveMonth}
                />
              ))}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

function MonthField({
  year,
  month,
  cents,
  pending,
  onSave,
}: {
  year: number;
  month: number;
  cents: number;
  pending: boolean;
  onSave: (month: number, cents: number) => Promise<boolean>;
}) {
  return (
    <label className="flex flex-col items-center gap-2">
      <span className="text-xs text-muted">{monthNames[month - 1]}</span>
      <AmountInput
        key={`${year}-${month}-${cents}`}
        cents={cents}
        minCents={0}
        disabled={pending}
        label={`Aporte de ${monthNames[month - 1]}`}
        className="h-9 w-full rounded-full bg-surface-muted px-2 text-center text-xs font-semibold text-ink outline-none focus:ring-1 focus:ring-accent"
        onCommit={(value) => onSave(month, value)}
      />
    </label>
  );
}
