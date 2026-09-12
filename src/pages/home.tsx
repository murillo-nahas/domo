import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { YearIncomeChart } from '../components/overview/year-income-chart';
import { PageHeader } from '../components/page-header';
import { AmountInput } from '../components/recurring/amount-input';
import { cardInitials } from '../lib/card-marks';
import { monthNames } from '../lib/dates';
import { upsertIncomeMonth, type IncomeMonth } from '../lib/income';
import {
  installmentEndsOn,
  remainingCount,
  type Installment,
} from '../lib/installments';
import { formatBRL } from '../lib/money';
import {
  computeOverview,
  endingInstallments,
  loadOverview,
  percentOf,
  type OverviewData,
  type OverviewTotals,
} from '../lib/overview';
import { updateProfileMoney, type ProfileMoney } from '../lib/profile';

const pillAmount =
  'h-10 w-full max-w-32 rounded-full bg-surface-muted px-3 text-right text-sm font-semibold text-ink outline-none focus:ring-1 focus:ring-accent';

export function Home() {
  const [data, setData] = useState<OverviewData>();
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState<string>();
  const [pending, setPending] = useState(false);

  const totals = useMemo(
    () =>
      data
        ? computeOverview(
            data.profile,
            data.cards,
            data.installments,
            data.recurring,
          )
        : undefined,
    [data],
  );

  useEffect(() => {
    void loadOverview().then((result) => {
      if (result.error) {
        setPageError(result.error);
      } else {
        setData(result.data);
      }

      setLoading(false);
    });
  }, []);

  async function saveProfile(
    patch: Partial<Pick<ProfileMoney, 'salaryCents' | 'reserveGoalCents'>>,
  ) {
    setPending(true);

    const { data: next, error } = await updateProfileMoney(patch);

    setPending(false);

    if (error || !next) {
      setPageError(error ?? 'Não foi possível salvar.');

      return false;
    }

    setData((current) =>
      current
        ? {
            ...current,
            profile: {
              ...next,
              reserveCents: current.profile.reserveCents,
            },
          }
        : current,
    );
    setPageError(undefined);

    return true;
  }

  async function saveIncome(month: number, amountCents: number) {
    if (!data) {
      return false;
    }

    setPending(true);

    const { data: next, error } = await upsertIncomeMonth(
      data.year,
      month,
      amountCents,
    );

    setPending(false);

    if (error || !next) {
      setPageError(error ?? 'Não foi possível salvar o recebimento.');

      return false;
    }

    setData((current) => {
      if (!current) {
        return current;
      }

      return {
        ...current,
        income: current.income.map((item) =>
          item.month === next.month ? next : item,
        ),
      };
    });
    setPageError(undefined);

    return true;
  }

  return (
    <main>
      <PageHeader title="Visão geral" description="Como o mês está fechando" />
      {pageError ? (
        <p className="mt-4 text-sm text-danger">{pageError}</p>
      ) : undefined}
      {loading || !data || !totals ? (
        <p className="mt-8 text-sm text-muted">Carregando…</p>
      ) : (
        <div className="mt-8 flex flex-col gap-5">
          <NetMonth totals={totals} />
          <CardsPreview cards={data.cards} totals={totals} pending={pending} />
          <EndingInstallments items={data.installments} pending={pending} />
          <FinanceSummary
            totals={totals}
            pending={pending}
            onSave={saveProfile}
          />
          <SalaryDistribution totals={totals} />
          <YearIncome
            year={data.year}
            income={data.income}
            pending={pending}
            onSave={saveIncome}
          />
        </div>
      )}
    </main>
  );
}

function NetMonth({ totals }: { totals: OverviewTotals }) {
  const committed = Math.min(totals.committedPercent ?? 0, 100);

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-surface lg:grid lg:grid-cols-2">
      <div className="p-4 sm:p-6">
        <h2 className="text-sm font-medium text-muted">Saldo líquido do mês</h2>
        <p className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
          R$ {formatBRL(totals.netCents)}
          <span className="mt-1 block text-base font-semibold text-muted sm:mt-0 sm:ml-2 sm:inline">
            / {formatBRL(totals.salaryCents)}
          </span>
        </p>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-track">
          <div
            className="h-full rounded-full bg-accent"
            style={{ width: `${committed}%` }}
          />
        </div>
        <p className="mt-3 text-sm text-muted">
          {totals.committedPercent === undefined
            ? 'Informe o salário para ver o comprometido.'
            : `${totals.committedPercent}% do salário comprometido`}
        </p>
      </div>
      <div className="bg-accent p-4 text-white sm:p-6">
        <div className="flex items-center gap-2 text-sm font-medium text-white/80">
          <span className="size-2 rounded-full bg-white" />
          Leitura do mês
        </div>
        <p className="mt-4 text-sm leading-relaxed text-white/90">
          {monthReading(totals)}
        </p>
      </div>
    </section>
  );
}

function monthReading(totals: OverviewTotals) {
  if (totals.salaryCents <= 0) {
    return 'Informe o salário na Conta para ver a leitura do mês.';
  }

  if (totals.netCents <= 0) {
    return 'O mês fecha sem sobra depois de tudo pago.';
  }

  const leftover = `Sobraram R$ ${formatBRL(totals.netCents)} depois de tudo pago.`;

  if (totals.reserveGoalCents <= 0) {
    return leftover;
  }

  if (totals.reserveMissingCents <= 0) {
    return `${leftover} A reserva já está na meta.`;
  }

  if (totals.reserveMonths === undefined) {
    return leftover;
  }

  const months =
    totals.reserveMonths === 1 ? '1 mês' : `${totals.reserveMonths} meses`;

  return `${leftover} Aportando esse valor, a reserva fecha em ${months}.`;
}

function CardsPreview({
  cards,
  totals,
  pending,
}: {
  cards: OverviewData['cards'];
  totals: OverviewTotals;
  pending: boolean;
}) {
  const preview = cards.slice(0, 2);

  return (
    <section className="rounded-xl border border-border bg-surface p-4 sm:p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <h2 className="text-base font-semibold text-muted">
          Faturas dos cartões
        </h2>
        <p className="text-xl font-extrabold tracking-tight">
          R$ {formatBRL(totals.cardsCents)}
        </p>
      </div>
      {preview.length === 0 ? (
        <p className="mt-6 text-sm text-muted">Nenhum cartão ainda.</p>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          {preview.map((card) => (
            <div key={card.id}>
              <div className="flex items-center gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-white">
                  {cardInitials(card.name)}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium">
                  {card.name}
                </span>
                <span className="text-sm font-semibold">
                  R$ {formatBRL(card.invoiceCents)}
                </span>
              </div>
              <div className="mt-3 h-1 overflow-hidden rounded-full bg-track">
                <div
                  className="h-full rounded-full bg-accent"
                  style={{
                    width: `${percentOf(card.invoiceCents, totals.cardsCents)}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          R$ {formatBRL(totals.cardInstallmentCents)} em parcelas
        </p>
        <Link
          to="/cards"
          className={`flex h-10 items-center rounded-[8px] bg-accent-soft px-5 text-sm font-semibold text-accent hover:bg-accent-soft/80 ${pending ? 'pointer-events-none opacity-70' : ''}`}
        >
          Ver cartões
        </Link>
      </div>
    </section>
  );
}

function EndingInstallments({
  items,
  pending,
}: {
  items: Installment[];
  pending: boolean;
}) {
  const preview = endingInstallments(items);

  return (
    <section className="rounded-xl border border-border bg-surface p-4 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <h2 className="text-base font-semibold text-muted">
          Parcelas terminando primeiro
        </h2>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-surface-muted px-3 py-1.5 text-sm text-muted">
            {items.length} {items.length === 1 ? 'ativa' : 'ativas'}
          </span>
          <Link
            to="/installments"
            className={`flex h-10 items-center rounded-[8px] bg-accent-soft px-5 text-sm font-semibold text-accent hover:bg-accent-soft/80 ${pending ? 'pointer-events-none opacity-70' : ''}`}
          >
            Ver todas as parcelas
          </Link>
        </div>
      </div>
      {preview.length === 0 ? (
        <p className="mt-6 text-sm text-muted">Nenhuma parcela em aberto.</p>
      ) : (
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {preview.map((item) => {
            const left = Math.max(remainingCount(item), 1);

            return (
              <article
                key={item.id}
                className="rounded-xl bg-surface-muted px-4 py-4"
              >
                <h3 className="truncate text-sm font-semibold">{item.name}</h3>
                <p className="mt-2 text-sm font-semibold text-success">
                  R$ {formatBRL(item.installmentCents)}
                </p>
                <p className="mt-2 text-sm text-muted">
                  {left} {left === 1 ? 'parcela' : 'parcelas'} ·{' '}
                  {installmentEndsOn(item)}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

function FinanceSummary({
  totals,
  pending,
  onSave,
}: {
  totals: OverviewTotals;
  pending: boolean;
  onSave: (
    patch: Partial<Pick<ProfileMoney, 'salaryCents' | 'reserveGoalCents'>>,
  ) => Promise<boolean>;
}) {
  return (
    <section className="rounded-xl border border-border bg-surface p-4 sm:p-6">
      <h2 className="text-base font-semibold text-muted">Resumo financeiro</h2>
      <dl className="mt-5 grid gap-x-10 gap-y-5 sm:grid-cols-2">
        <SummaryRow label="Salário atual">
          <AmountInput
            key={`salary-${totals.salaryCents}`}
            cents={totals.salaryCents}
            minCents={0}
            disabled={pending}
            label="Salário atual"
            className={pillAmount}
            onCommit={(cents) => onSave({ salaryCents: cents })}
          />
        </SummaryRow>
        <SummaryRow label="Estimativa de gasto mensal">
          <span className="text-lg font-extrabold text-danger">
            R$ {formatBRL(totals.outgoingCents)}
          </span>
        </SummaryRow>
        <SummaryRow label="Reserva de emergência">
          <span className="text-lg font-extrabold">
            R$ {formatBRL(totals.reserveCents)}
          </span>
        </SummaryRow>
        <SummaryRow label="Meta da reserva">
          <AmountInput
            key={`goal-${totals.reserveGoalCents}`}
            cents={totals.reserveGoalCents}
            minCents={0}
            disabled={pending}
            label="Meta da reserva"
            className={pillAmount}
            onCommit={(cents) => onSave({ reserveGoalCents: cents })}
          />
        </SummaryRow>
      </dl>
      <div className="mt-6 rounded-xl bg-surface-muted px-5 py-4">
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm font-medium">Meta atingida</p>
          <p className="text-sm font-semibold text-accent">
            {totals.reserveProgressPercent === undefined
              ? '—'
              : `${totals.reserveProgressPercent}%`}
          </p>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-track">
          <div
            className="h-full rounded-full bg-accent"
            style={{ width: `${totals.reserveProgressPercent ?? 0}%` }}
          />
        </div>
        <p className="mt-3 text-sm text-muted">
          {totals.reserveGoalCents <= 0
            ? 'Informe a meta da reserva.'
            : `Faltam R$ ${formatBRL(totals.reserveMissingCents)}`}
        </p>
      </div>
    </section>
  );
}

function SummaryRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
      <dt className="text-sm text-muted">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function SalaryDistribution({ totals }: { totals: OverviewTotals }) {
  const salary = totals.salaryCents;
  const cardsShare = percentOf(totals.cardsCents, salary);
  const pixShare = percentOf(totals.pixCents, salary);
  const fixedShare = percentOf(totals.fixedCents, salary);
  const leftoverShare =
    salary > 0 ? Math.max(100 - cardsShare - pixShare - fixedShare, 0) : 0;

  return (
    <section className="rounded-xl border border-border bg-surface p-4 sm:p-6">
      <h2 className="text-base font-semibold text-muted">
        Distribuição do salário
      </h2>
      <div className="mt-5 flex flex-wrap gap-2">
        <StatChip
          label="Salário"
          value={`R$ ${formatBRL(totals.salaryCents)}`}
        />
        <StatChip
          label="Compras fixas"
          value={`R$ ${formatBRL(totals.fixedCents)}`}
        />
        <StatChip
          label="Cartões"
          value={`R$ ${formatBRL(totals.cardsCents)}`}
        />
        <StatChip
          label="Parcelas no Pix"
          value={`R$ ${formatBRL(totals.pixCents)}`}
        />
        <StatChip
          label="Total de saídas"
          value={`R$ ${formatBRL(totals.outgoingCents)}`}
          tone="danger"
        />
        <StatChip
          label="Saldo líquido"
          value={`R$ ${formatBRL(totals.netCents)}`}
          tone="success"
        />
      </div>
      <div className="mt-6 flex h-2.5 overflow-hidden rounded-full bg-track">
        <BarShare width={cardsShare} className="bg-accent" />
        <BarShare width={pixShare} className="bg-accent/55" />
        <BarShare width={fixedShare} className="bg-accent/25" />
        <BarShare width={leftoverShare} className="bg-success" />
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
        <LegendDot className="bg-accent" label={`Cartões ${cardsShare}%`} />
        <LegendDot
          className="bg-accent/55"
          label={`Parcelas no débito ${pixShare}%`}
        />
        <LegendDot
          className="bg-accent/25"
          label={`Compras fixas ${fixedShare}%`}
        />
        <LegendDot className="bg-success" label={`Sobra ${leftoverShare}%`} />
      </ul>
    </section>
  );
}

function StatChip({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: 'danger' | 'success';
}) {
  const toneClass =
    tone === 'danger'
      ? 'bg-danger-soft text-danger'
      : tone === 'success'
        ? 'bg-success-soft text-success'
        : 'bg-surface-muted';

  return (
    <div
      className={`min-w-0 flex-1 rounded-xl px-4 py-3 sm:min-w-36 sm:flex-none ${toneClass}`}
    >
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-sm font-extrabold">{value}</p>
    </div>
  );
}

function BarShare({ width, className }: { width: number; className: string }) {
  if (width <= 0) {
    return undefined;
  }

  return (
    <div className={`h-full ${className}`} style={{ width: `${width}%` }} />
  );
}

function LegendDot({ className, label }: { className: string; label: string }) {
  return (
    <li className="flex items-center gap-2">
      <span className={`size-2 rounded-full ${className}`} />
      {label}
    </li>
  );
}

function YearIncome({
  year,
  income,
  pending,
  onSave,
}: {
  year: number;
  income: IncomeMonth[];
  pending: boolean;
  onSave: (month: number, cents: number) => Promise<boolean>;
}) {
  const total = income.reduce((sum, item) => sum + item.amountCents, 0);

  return (
    <section className="rounded-xl border border-border bg-surface p-4 sm:p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <h2 className="text-base font-semibold text-muted">
          Recebimentos no ano
        </h2>
        <p className="text-sm text-muted sm:text-right">
          Total recebido{' '}
          <span className="text-xl font-extrabold tracking-tight text-ink">
            R$ {formatBRL(total)}
          </span>
        </p>
      </div>
      <div className="mt-6">
        <YearIncomeChart values={income.map((item) => item.amountCents)} />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6 xl:grid-cols-9">
        {income.slice(0, 9).map((item) => (
          <YearIncomeMonth
            key={item.month}
            year={year}
            item={item}
            pending={pending}
            onSave={onSave}
          />
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6 xl:grid-cols-9">
        {income.slice(9).map((item) => (
          <YearIncomeMonth
            key={item.month}
            year={year}
            item={item}
            pending={pending}
            onSave={onSave}
          />
        ))}
      </div>
    </section>
  );
}

function YearIncomeMonth({
  year,
  item,
  pending,
  onSave,
}: {
  year: number;
  item: IncomeMonth;
  pending: boolean;
  onSave: (month: number, cents: number) => Promise<boolean>;
}) {
  const name = monthNames[item.month - 1];

  return (
    <label className="flex flex-col items-center gap-2">
      <span className="text-xs text-muted">{name}</span>
      <AmountInput
        key={`${year}-${item.month}-${item.amountCents}`}
        cents={item.amountCents}
        minCents={0}
        disabled={pending}
        label={`Recebimento de ${name}`}
        className="h-9 w-full rounded-full bg-surface-muted px-2 text-center text-xs font-semibold text-ink outline-none focus:ring-1 focus:ring-accent"
        onCommit={(cents) => onSave(item.month, cents)}
      />
    </label>
  );
}
