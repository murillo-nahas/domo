import { useState } from 'react';
import { formatBRL, parseBRL } from '../../lib/money';
import { MoneyInput } from '../ui/money-input';

type AmountInputProps = {
  cents: number;
  minCents?: number;
  disabled?: boolean;
  label?: string;
  className?: string;
  onCommit: (cents: number) => Promise<boolean>;
};

export function AmountInput({
  cents,
  minCents = 1,
  disabled = false,
  label = 'Valor mensal',
  className,
  onCommit,
}: AmountInputProps) {
  const [draft, setDraft] = useState(() => formatBRL(cents));

  async function commit(raw = draft) {
    const parsed = parseBRL(raw);

    if (parsed === undefined || parsed < minCents || parsed === cents) {
      setDraft(formatBRL(cents));

      return;
    }

    const ok = await onCommit(parsed);

    if (!ok) {
      setDraft(formatBRL(cents));
    }
  }

  return (
    <MoneyInput
      value={draft}
      disabled={disabled}
      label={label}
      onChange={setDraft}
      onBlur={(raw) => {
        void commit(raw);
      }}
      className={
        className ??
        'h-10 w-28 rounded-md bg-surface-muted px-3 text-right text-sm font-semibold text-accent outline-none focus:ring-1 focus:ring-accent'
      }
    />
  );
}
