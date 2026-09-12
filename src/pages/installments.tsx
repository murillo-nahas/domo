import { useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { PageHeader } from '../components/page-header';
import { AmountInput } from '../components/recurring/amount-input';
import { Button } from '../components/ui/button';
import { Dialog } from '../components/ui/dialog';
import { Field, Select } from '../components/ui/field';
import { fieldErrors } from '../lib/auth';
import { listCards, type Card } from '../lib/cards';
import {
  createInstallment,
  deleteInstallment,
  installmentEndsOn,
  installmentSchema,
  listInstallments,
  progressPercent,
  remainingBalance,
  updateInstallmentAmount,
  type ChargeKind,
  type Installment,
} from '../lib/installments';
import { formatBRL, parseBRL } from '../lib/money';

type FieldKey =
  | 'name'
  | 'installmentCents'
  | 'currentInstallment'
  | 'totalInstallments'
  | 'cardId';

export function Installments() {
  const [items, setItems] = useState<Installment[]>([]);
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState<string>();
  const [adding, setAdding] = useState(false);
  const [removeItem, setRemoveItem] = useState<Installment>();
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [currentInstallment, setCurrentInstallment] = useState('1');
  const [totalInstallments, setTotalInstallments] = useState('12');
  const [charge, setCharge] = useState<ChargeKind>('card');
  const [cardId, setCardId] = useState('');
  const [fieldErrs, setFieldErrs] = useState<Partial<Record<FieldKey, string>>>(
    {},
  );
  const [formError, setFormError] = useState<string>();
  const [pending, setPending] = useState(false);

  const monthlyTotal = items.reduce(
    (total, item) => total + item.installmentCents,
    0,
  );
  const openBalance = items.reduce(
    (total, item) => total + remainingBalance(item),
    0,
  );
  const chargedOnCard = items
    .filter((item) => item.charge === 'card')
    .reduce((total, item) => total + item.installmentCents, 0);

  useEffect(() => {
    void Promise.all([listInstallments(), listCards()]).then(
      ([itemsResult, cardsResult]) => {
        if (itemsResult.error) {
          setPageError(itemsResult.error);
        } else {
          setItems(itemsResult.data ?? []);
        }

        if (cardsResult.error) {
          setPageError((current) => current ?? cardsResult.error);
        } else {
          setCards(cardsResult.data ?? []);
        }

        setLoading(false);
      },
    );
  }, []);

  function closeAdd() {
    setAdding(false);
    setName('');
    setAmount('');
    setCurrentInstallment('1');
    setTotalInstallments('12');
    setCharge('card');
    setCardId('');
    setFieldErrs({});
    setFormError(undefined);
  }

  function clearField(key: FieldKey) {
    setFieldErrs((current) => ({ ...current, [key]: undefined }));
  }

  async function handleAdd() {
    const parsed = installmentSchema.safeParse({
      name,
      installmentCents: parseBRL(amount) ?? 0,
      currentInstallment: Number(currentInstallment) || 0,
      totalInstallments: Number(totalInstallments) || 0,
      charge,
      cardId: charge === 'card' ? cardId || undefined : undefined,
    });

    if (!parsed.success) {
      setFormError(undefined);
      setFieldErrs(
        fieldErrors(parsed.error) as Partial<Record<FieldKey, string>>,
      );

      return;
    }

    setFieldErrs({});
    setFormError(undefined);
    setPending(true);

    try {
      const { data, error } = await createInstallment(parsed.data);

      if (error || !data) {
        setFormError(error ?? 'Não foi possível salvar.');

        return;
      }

      setItems((current) => [...current, data]);
      closeAdd();
    } catch {
      setFormError('Não foi possível salvar.');
    } finally {
      setPending(false);
    }
  }

  async function handleAmount(id: string, installmentCents: number) {
    const { data, error } = await updateInstallmentAmount(id, installmentCents);

    if (error || !data) {
      setPageError(error ?? 'Não foi possível atualizar a parcela.');

      return false;
    }

    setItems((current) =>
      current.map((item) => (item.id === id ? data : item)),
    );
    setPageError(undefined);

    return true;
  }

  async function handleRemove() {
    if (!removeItem) {
      return;
    }

    setPending(true);

    try {
      const { error } = await deleteInstallment(removeItem.id);

      if (error) {
        setPageError(error);

        return;
      }

      setItems((current) =>
        current.filter((item) => item.id !== removeItem.id),
      );
      setRemoveItem(undefined);
      setPageError(undefined);
    } catch {
      setPageError('Não foi possível remover.');
    } finally {
      setPending(false);
    }
  }

  return (
    <main>
      <PageHeader
        title="Parcelas"
        description="Tudo que ainda tem parcelas em aberto"
        action={
          <Button
            variant="primary"
            size="pill"
            disabled={pending}
            onClick={() => setAdding(true)}
          >
            + Nova parcela
          </Button>
        }
      />
      {pageError ? (
        <p className="mt-4 text-sm text-danger">{pageError}</p>
      ) : undefined}
      {loading ? (
        <p className="mt-8 text-sm text-muted">Carregando…</p>
      ) : (
        <>
          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            <SummaryCard
              label="Parcela mensal total"
              value={`R$ ${formatBRL(monthlyTotal)}`}
            />
            <SummaryCard
              label="Saldo devedor em aberto"
              value={`R$ ${formatBRL(openBalance)}`}
              danger
            />
            <SummaryCard
              label="Cobrado no cartão"
              value={`R$ ${formatBRL(chargedOnCard)}`}
            />
          </div>
          <section className="mt-5 rounded-xl border border-border bg-surface p-4 sm:p-6">
            <h2 className="text-base font-semibold text-muted">
              Parcelas em aberto
            </h2>
            {items.length === 0 ? (
              <p className="mt-6 text-sm text-muted">
                Nenhuma parcela em aberto.
              </p>
            ) : (
              <>
                <ul className="mt-6 divide-y divide-border md:hidden">
                  {items.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {item.name}
                          </p>
                          <p className="mt-1 text-xs text-muted">
                            {item.charge === 'card' ? 'cartão' : 'pix'} ·{' '}
                            {item.currentInstallment} de{' '}
                            {item.totalInstallments} · {installmentEndsOn(item)}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Remover ${item.name}`}
                          disabled={pending}
                          onClick={() => setRemoveItem(item)}
                          className="cursor-pointer p-1 text-muted hover:text-ink disabled:cursor-not-allowed"
                        >
                          <X className="size-4" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <AmountInput
                          key={`${item.id}-${item.installmentCents}`}
                          cents={item.installmentCents}
                          disabled={pending}
                          label={`Parcela de ${item.name}`}
                          onCommit={(cents) => handleAmount(item.id, cents)}
                        />
                        <p className="text-sm font-semibold text-danger">
                          R$ {formatBRL(remainingBalance(item))}
                        </p>
                      </div>
                      <div className="h-1 overflow-hidden rounded-full bg-track">
                        <div
                          className="h-full rounded-full bg-accent"
                          style={{ width: `${progressPercent(item)}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 hidden overflow-x-auto md:block">
                  <table className="w-full min-w-[52rem] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-border text-xs font-semibold tracking-wide text-muted">
                        <th className="pb-3 font-semibold">Descrição</th>
                        <th className="pb-3 font-semibold">Parcela</th>
                        <th className="pb-3 font-semibold">Progresso</th>
                        <th className="w-40 pb-3 pr-10 text-right font-semibold">
                          Saldo devedor
                        </th>
                        <th className="w-36 pb-3 pl-2 font-semibold">
                          Termina
                        </th>
                        <th className="w-8 pb-3">
                          <span className="sr-only">Remover</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {items.map((item) => (
                        <tr key={item.id}>
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-2">
                              <span className="truncate text-sm font-medium">
                                {item.name}
                              </span>
                              <span className="shrink-0 rounded-full bg-surface-muted px-2 py-0.5 text-xs text-muted">
                                {item.charge === 'card' ? 'cartão' : 'pix'}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 pr-4">
                            <AmountInput
                              key={`${item.id}-${item.installmentCents}`}
                              cents={item.installmentCents}
                              disabled={pending}
                              label={`Parcela de ${item.name}`}
                              onCommit={(cents) => handleAmount(item.id, cents)}
                            />
                          </td>
                          <td className="py-3 pr-6">
                            <p className="text-sm">
                              {item.currentInstallment} de{' '}
                              {item.totalInstallments}
                            </p>
                            <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-track">
                              <div
                                className="h-full rounded-full bg-accent"
                                style={{ width: `${progressPercent(item)}%` }}
                              />
                            </div>
                          </td>
                          <td className="py-3 pr-10 text-right text-sm font-semibold whitespace-nowrap text-danger">
                            R$ {formatBRL(remainingBalance(item))}
                          </td>
                          <td className="py-3 pl-2 pr-4 text-sm whitespace-nowrap text-muted">
                            {installmentEndsOn(item)}
                          </td>
                          <td className="py-3">
                            <button
                              type="button"
                              aria-label={`Remover ${item.name}`}
                              disabled={pending}
                              onClick={() => setRemoveItem(item)}
                              className="cursor-pointer p-1 text-muted hover:text-ink disabled:cursor-not-allowed"
                            >
                              <X className="size-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>
        </>
      )}
      <Dialog
        open={adding}
        title="Nova parcela"
        description="Ela entra no total mensal e no saldo devedor."
        onClose={closeAdd}
      >
        <form
          className="mt-6 flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            void handleAdd();
          }}
        >
          <Field
            id="installment-name"
            label="Descrição"
            value={name}
            placeholder="Ex: Notebook novo"
            error={fieldErrs.name}
            onChange={(value) => {
              setName(value);
              clearField('name');
            }}
          />
          <Field
            id="installment-amount"
            label="Valor da parcela (R$)"
            type="money"
            value={amount}
            placeholder="0,00"
            error={fieldErrs.installmentCents}
            onChange={(value) => {
              setAmount(value);
              clearField('installmentCents');
            }}
          />
          <div className="grid grid-cols-2 gap-3">
            <Field
              id="installment-current"
              label="Parcela atual"
              type="count"
              value={currentInstallment}
              error={fieldErrs.currentInstallment}
              onChange={(value) => {
                setCurrentInstallment(value);
                clearField('currentInstallment');
              }}
            />
            <Field
              id="installment-total"
              label="Total de parcelas"
              type="count"
              value={totalInstallments}
              error={fieldErrs.totalInstallments}
              onChange={(value) => {
                setTotalInstallments(value);
                clearField('totalInstallments');
              }}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <p className="text-sm text-muted">Forma de cobrança</p>
            <div className="grid grid-cols-2 rounded-[8px] bg-surface-muted p-1.5">
              <ChargeOption
                label="Cartão"
                selected={charge === 'card'}
                onSelect={() => setCharge('card')}
              />
              <ChargeOption
                label="Pix"
                selected={charge === 'pix'}
                onSelect={() => {
                  setCharge('pix');
                  setCardId('');
                  clearField('cardId');
                }}
              />
            </div>
          </div>
          {charge === 'card' ? (
            <Select
              id="installment-card"
              label="Qual cartão"
              value={cardId}
              error={fieldErrs.cardId}
              disabled={cards.length === 0}
              onChange={(value) => {
                setCardId(value);
                clearField('cardId');
              }}
            >
              <option value="">
                {cards.length === 0
                  ? 'Nenhum cartão ainda'
                  : 'Escolha o cartão'}
              </option>
              {cards.map((card) => (
                <option key={card.id} value={card.id}>
                  {card.name}
                </option>
              ))}
            </Select>
          ) : undefined}
          {formError ? (
            <p className="text-sm text-danger">{formError}</p>
          ) : undefined}
          <div className="mt-2 flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={closeAdd}>
              Cancelar
            </Button>
            <Button type="submit" size="pill" loading={pending}>
              {pending ? 'Salvando…' : 'Adicionar'}
            </Button>
          </div>
        </form>
      </Dialog>
      <Dialog
        open={Boolean(removeItem)}
        title={`Remover ${removeItem?.name ?? ''}?`}
        description="Essa parcela sai do total mensal e do saldo devedor. Dá para adicionar de novo depois."
        icon={
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-danger-soft text-danger">
            <Trash2 className="size-4" />
          </span>
        }
        onClose={() => setRemoveItem(undefined)}
      >
        <div className="mt-6 flex justify-end gap-3">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setRemoveItem(undefined)}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant="dangerFill"
            size="pill"
            loading={pending}
            onClick={() => {
              void handleRemove();
            }}
          >
            {pending ? 'Removendo…' : 'Remover'}
          </Button>
        </div>
      </Dialog>
    </main>
  );
}

function SummaryCard({
  label,
  value,
  danger = false,
}: {
  label: string;
  value: string;
  danger?: boolean;
}) {
  return (
    <section className="rounded-xl border border-border bg-surface p-4 sm:p-6">
      <h2 className="text-sm font-medium text-muted">{label}</h2>
      <p
        className={`mt-3 text-2xl font-extrabold tracking-tight ${danger ? 'text-danger' : ''}`}
      >
        {value}
      </p>
    </section>
  );
}

function ChargeOption({
  label,
  selected,
  onSelect,
}: {
  label: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`h-10 cursor-pointer rounded-[8px] px-3 text-sm font-semibold transition-colors ${
        selected ? 'bg-accent text-white' : 'bg-transparent text-ink'
      }`}
    >
      {label}
    </button>
  );
}
