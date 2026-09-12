import { useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { PageHeader } from '../components/page-header';
import { AmountInput } from '../components/recurring/amount-input';
import { Button } from '../components/ui/button';
import { Dialog } from '../components/ui/dialog';
import { Field, Select } from '../components/ui/field';
import { fieldErrors } from '../lib/auth';
import { listCards, type Card } from '../lib/cards';
import { formatBRL, parseBRL } from '../lib/money';
import {
  createRecurring,
  deleteRecurring,
  listRecurring,
  recurringItemSchema,
  updateRecurringAmount,
  type RecurringItem,
} from '../lib/recurring';
import type { RecurringKind } from '../lib/database.types';

type AddKind = RecurringKind | undefined;

const addCopy = {
  fixed: {
    title: 'Nova compra fixa',
    description: 'Sai todo mês, sem variação.',
    nameLabel: 'Descrição',
    namePlaceholder: 'Ex: Academia',
    action: '+ Nova compra fixa',
  },
  subscription: {
    title: 'Nova assinatura',
    description: 'Streaming ou débito automático.',
    nameLabel: 'Nome',
    namePlaceholder: 'Ex: HBO Max',
    action: '+ Nova assinatura',
  },
} as const;

function sumCents(items: RecurringItem[]) {
  return items.reduce((total, item) => total + item.monthlyCents, 0);
}

export function Fixed() {
  const [items, setItems] = useState<RecurringItem[]>([]);
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState<string>();
  const [addKind, setAddKind] = useState<AddKind>();
  const [removeItem, setRemoveItem] = useState<RecurringItem>();
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [cardId, setCardId] = useState('');
  const [fieldErrs, setFieldErrs] = useState<
    Partial<Record<'name' | 'monthlyCents', string>>
  >({});
  const [formError, setFormError] = useState<string>();
  const [pending, setPending] = useState(false);

  const fixedItems = items.filter((item) => item.kind === 'fixed');
  const subscriptionItems = items.filter(
    (item) => item.kind === 'subscription',
  );
  const fixedTotal = sumCents(fixedItems);
  const subscriptionTotal = sumCents(subscriptionItems);

  async function refresh() {
    const [itemsResult, cardsResult] = await Promise.all([
      listRecurring(),
      listCards(),
    ]);

    if (itemsResult.error) {
      setPageError(itemsResult.error);

      return;
    }

    if (cardsResult.error) {
      setPageError(cardsResult.error);

      return;
    }

    setPageError(undefined);
    setItems(itemsResult.data ?? []);
    setCards(cardsResult.data ?? []);
  }

  useEffect(() => {
    void refresh().finally(() => setLoading(false));
  }, []);

  function closeAdd() {
    setAddKind(undefined);
    setName('');
    setAmount('');
    setCardId('');
    setFieldErrs({});
    setFormError(undefined);
  }

  async function handleAdd() {
    if (!addKind) {
      return;
    }

    const monthlyCents = parseBRL(amount);
    const parsed = recurringItemSchema.safeParse({
      name,
      monthlyCents: monthlyCents ?? 0,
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
      const { data, error } = await createRecurring(
        addKind,
        parsed.data.name,
        parsed.data.monthlyCents,
        cardId || undefined,
      );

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

  async function handleAmount(id: string, monthlyCents: number) {
    const { data, error } = await updateRecurringAmount(id, monthlyCents);

    if (error || !data) {
      setPageError(error ?? 'Não foi possível atualizar o valor.');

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
      const { error } = await deleteRecurring(removeItem.id);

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

  const add = addKind ? addCopy[addKind] : undefined;

  return (
    <main>
      <PageHeader
        title="Fixas e assinaturas"
        description="O que sai todo mês sem variação"
      />
      {pageError ? (
        <p className="mt-4 text-sm text-danger">{pageError}</p>
      ) : undefined}
      {loading ? (
        <p className="mt-8 text-sm text-muted">Carregando…</p>
      ) : (
        <div className="mt-8 grid items-start gap-5 lg:grid-cols-2">
          <RecurringCard
            title="Compras fixas"
            total={fixedTotal}
            items={fixedItems}
            cards={cards}
            addLabel={addCopy.fixed.action}
            busy={pending}
            onAdd={() => setAddKind('fixed')}
            onAmount={handleAmount}
            onRemove={setRemoveItem}
          />
          <RecurringCard
            title="Streamings e débito automático"
            total={subscriptionTotal}
            subtitle={`${subscriptionItems.length} ${subscriptionItems.length === 1 ? 'assinatura' : 'assinaturas'} · R$ ${formatBRL(subscriptionTotal * 12)} por ano`}
            items={subscriptionItems}
            cards={cards}
            addLabel={addCopy.subscription.action}
            busy={pending}
            onAdd={() => setAddKind('subscription')}
            onAmount={handleAmount}
            onRemove={setRemoveItem}
          />
        </div>
      )}
      <Dialog
        open={Boolean(add)}
        title={add?.title ?? ''}
        description={add?.description}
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
            id="recurring-name"
            label={add?.nameLabel ?? 'Nome'}
            value={name}
            placeholder={add?.namePlaceholder}
            error={fieldErrs.name}
            onChange={(value) => {
              setName(value);
              setFieldErrs((current) => ({ ...current, name: undefined }));
            }}
          />
          <Field
            id="recurring-amount"
            label="Valor mensal (R$)"
            type="money"
            value={amount}
            placeholder="0,00"
            error={fieldErrs.monthlyCents}
            onChange={(value) => {
              setAmount(value);
              setFieldErrs((current) => ({
                ...current,
                monthlyCents: undefined,
              }));
            }}
          />
          <Select
            id="recurring-card"
            label="Cartão"
            value={cardId}
            onChange={setCardId}
            disabled={cards.length === 0}
          >
            <option value="">
              {cards.length === 0 ? 'Nenhum cartão ainda' : 'Sem cartão'}
            </option>
            {cards.map((card) => (
              <option key={card.id} value={card.id}>
                {card.name}
              </option>
            ))}
          </Select>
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
        description={
          removeItem?.kind === 'subscription'
            ? 'Essa assinatura sai do total mensal. Dá para adicionar de novo depois.'
            : 'Essa compra fixa sai do total mensal. Dá para adicionar de novo depois.'
        }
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

function RecurringCard({
  title,
  total,
  subtitle,
  items,
  cards,
  addLabel,
  busy,
  onAdd,
  onAmount,
  onRemove,
}: {
  title: string;
  total: number;
  subtitle?: string;
  items: RecurringItem[];
  cards: Card[];
  addLabel: string;
  busy: boolean;
  onAdd: () => void;
  onAmount: (id: string, cents: number) => Promise<boolean>;
  onRemove: (item: RecurringItem) => void;
}) {
  return (
    <section className="rounded-xl border border-border bg-surface p-4 sm:p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-muted">{title}</h2>
          {subtitle ? (
            <p className="mt-1 text-sm text-muted">{subtitle}</p>
          ) : undefined}
        </div>
        <p className="text-xl font-extrabold tracking-tight">
          R$ {formatBRL(total)}
        </p>
      </div>
      <ul className="mt-6 divide-y divide-border">
        {items.map((item) => {
          const cardName = cards.find((card) => card.id === item.cardId)?.name;

          return (
            <li
              key={item.id}
              className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">
                  {item.name}
                </span>
                {cardName ? (
                  <span className="block truncate text-xs text-muted">
                    {cardName}
                  </span>
                ) : undefined}
              </span>
              <div className="flex items-center justify-end gap-2">
                <AmountInput
                  key={`${item.id}-${item.monthlyCents}`}
                  cents={item.monthlyCents}
                  disabled={busy}
                  onCommit={(cents) => onAmount(item.id, cents)}
                />
                <button
                  type="button"
                  aria-label={`Remover ${item.name}`}
                  disabled={busy}
                  onClick={() => onRemove(item)}
                  className="cursor-pointer p-1 text-muted hover:text-ink disabled:cursor-not-allowed"
                >
                  <X className="size-4" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="mt-5">
        <Button
          variant="soft"
          disabled={busy}
          onClick={onAdd}
          className="w-full sm:w-auto"
        >
          {addLabel}
        </Button>
      </div>
    </section>
  );
}
