import { useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { PageHeader } from '../components/page-header';
import { AmountInput } from '../components/recurring/amount-input';
import { Button } from '../components/ui/button';
import { Dialog } from '../components/ui/dialog';
import { Field } from '../components/ui/field';
import { fieldErrors } from '../lib/auth';
import { cardInitials } from '../lib/card-marks';
import {
  cardSchema,
  createCard,
  deleteCard,
  listCards,
  updateCardInvoice,
  type Card,
} from '../lib/cards';
import { formatBRL, parseBRL } from '../lib/money';
import { getSalaryCents } from '../lib/profile';

function shareOfTotal(cents: number, total: number) {
  if (total <= 0) {
    return 0;
  }

  return Math.round((cents / total) * 100);
}

export function Cards() {
  const [cards, setCards] = useState<Card[]>([]);
  const [salaryCents, setSalaryCents] = useState(0);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState<string>();
  const [adding, setAdding] = useState(false);
  const [removeCard, setRemoveCard] = useState<Card>();
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [fieldErrs, setFieldErrs] = useState<
    Partial<Record<'name' | 'invoiceCents', string>>
  >({});
  const [formError, setFormError] = useState<string>();
  const [pending, setPending] = useState(false);

  const invoiceTotal = cards.reduce(
    (total, card) => total + card.invoiceCents,
    0,
  );
  const salaryShare =
    salaryCents > 0
      ? Math.round((invoiceTotal / salaryCents) * 100)
      : undefined;

  useEffect(() => {
    void Promise.all([listCards(), getSalaryCents()]).then(
      ([cardsResult, salaryResult]) => {
        if (cardsResult.error) {
          setPageError(cardsResult.error);
        } else {
          setCards(cardsResult.data ?? []);
        }

        if (salaryResult.error) {
          setPageError((current) => current ?? salaryResult.error);
        } else {
          setSalaryCents(salaryResult.data ?? 0);
        }

        setLoading(false);
      },
    );
  }, []);

  function closeAdd() {
    setAdding(false);
    setName('');
    setAmount('');
    setFieldErrs({});
    setFormError(undefined);
  }

  async function handleAdd() {
    const invoiceCents = parseBRL(amount) ?? 0;
    const parsed = cardSchema.safeParse({
      name,
      invoiceCents: amount.trim() === '' ? 0 : invoiceCents,
    });

    if (!parsed.success) {
      setFormError(undefined);
      setFieldErrs(fieldErrors(parsed.error));

      return;
    }

    setFieldErrs({});
    setFormError(undefined);
    setPending(true);

    try {
      const { data, error } = await createCard(
        parsed.data.name,
        parsed.data.invoiceCents,
      );

      if (error || !data) {
        setFormError(error ?? 'Não foi possível salvar.');

        return;
      }

      setCards((current) => [...current, data]);
      closeAdd();
    } catch {
      setFormError('Não foi possível salvar.');
    } finally {
      setPending(false);
    }
  }

  async function handleInvoice(id: string, invoiceCents: number) {
    const { data, error } = await updateCardInvoice(id, invoiceCents);

    if (error || !data) {
      setPageError(error ?? 'Não foi possível atualizar a fatura.');

      return false;
    }

    setCards((current) =>
      current.map((card) => (card.id === id ? data : card)),
    );
    setPageError(undefined);

    return true;
  }

  async function handleRemove() {
    if (!removeCard) {
      return;
    }

    setPending(true);

    try {
      const { error } = await deleteCard(removeCard.id);

      if (error) {
        setPageError(error);

        return;
      }

      setCards((current) =>
        current.filter((card) => card.id !== removeCard.id),
      );
      setRemoveCard(undefined);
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
        title="Cartões"
        description="Faturas do ciclo atual"
        action={
          <Button
            variant="primary"
            size="pill"
            disabled={pending}
            onClick={() => setAdding(true)}
          >
            + Novo cartão
          </Button>
        }
      />
      {pageError ? (
        <p className="mt-4 text-sm text-danger">{pageError}</p>
      ) : undefined}
      {loading ? (
        <p className="mt-8 text-sm text-muted">Carregando…</p>
      ) : (
        <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(16rem,0.8fr)]">
          <section className="rounded-xl border border-border bg-surface p-4 sm:p-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <h2 className="text-base font-semibold text-muted">
                Faturas dos cartões
              </h2>
              <p className="text-xl font-extrabold tracking-tight">
                R$ {formatBRL(invoiceTotal)}
              </p>
            </div>
            {cards.length === 0 ? (
              <p className="mt-6 text-sm text-muted">Nenhum cartão ainda.</p>
            ) : (
              <ul className="mt-6 divide-y divide-border">
                {cards.map((card) => (
                  <li
                    key={card.id}
                    className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-white">
                        {cardInitials(card.name)}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-medium">
                        {card.name}
                      </span>
                      <span className="w-10 text-right text-sm text-muted">
                        {shareOfTotal(card.invoiceCents, invoiceTotal)}%
                      </span>
                    </div>
                    <div className="flex items-center justify-end gap-2">
                      <AmountInput
                        key={`${card.id}-${card.invoiceCents}`}
                        cents={card.invoiceCents}
                        minCents={0}
                        disabled={pending}
                        label={`Fatura de ${card.name}`}
                        onCommit={(cents) => handleInvoice(card.id, cents)}
                      />
                      <button
                        type="button"
                        aria-label={`Remover ${card.name}`}
                        disabled={pending}
                        onClick={() => setRemoveCard(card)}
                        className="cursor-pointer p-1 text-muted hover:text-ink disabled:cursor-not-allowed"
                      >
                        <X className="size-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className="rounded-xl bg-accent p-4 text-white sm:p-6">
            <h2 className="text-sm font-medium text-white/80">
              Peso das faturas no salário
            </h2>
            <p className="mt-3 text-4xl font-extrabold tracking-tight">
              {salaryShare === undefined ? '—' : `${salaryShare}%`}
            </p>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/25">
              <div
                className="h-full rounded-full bg-white"
                style={{
                  width: `${Math.min(salaryShare ?? 0, 100)}%`,
                }}
              />
            </div>
            <p className="mt-4 text-sm text-white/80">
              {salaryCents > 0
                ? `R$ ${formatBRL(invoiceTotal)} das faturas em relação ao salário de R$ ${formatBRL(salaryCents)}.`
                : 'Informe o salário na Conta para ver o peso das faturas.'}
            </p>
          </section>
        </div>
      )}
      <Dialog
        open={adding}
        title="Novo cartão"
        description="O valor é a fatura do ciclo atual."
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
            id="card-name"
            label="Nome do cartão"
            value={name}
            placeholder="Ex: Inter Mastercard"
            error={fieldErrs.name}
            onChange={(value) => {
              setName(value);
              setFieldErrs((current) => ({ ...current, name: undefined }));
            }}
          />
          <Field
            id="card-invoice"
            label="Fatura atual (R$)"
            type="money"
            value={amount}
            placeholder="0,00"
            error={fieldErrs.invoiceCents}
            onChange={(value) => {
              setAmount(value);
              setFieldErrs((current) => ({
                ...current,
                invoiceCents: undefined,
              }));
            }}
          />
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
        open={Boolean(removeCard)}
        title={`Remover ${removeCard?.name ?? ''}?`}
        description="Essa fatura sai do total mensal. Dá para adicionar de novo depois."
        icon={
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-danger-soft text-danger">
            <Trash2 className="size-4" />
          </span>
        }
        onClose={() => setRemoveCard(undefined)}
      >
        <div className="mt-6 flex justify-end gap-3">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setRemoveCard(undefined)}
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
