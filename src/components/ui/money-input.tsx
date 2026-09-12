import { useRef } from 'react';
import { completeBRL, maskBRL } from '../../lib/money';

type MoneyInputProps = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  autoComplete?: string;
  error?: boolean;
  label?: string;
  className: string;
};

function caretFromUnits(value: string, units: number) {
  if (units <= 0) {
    return 0;
  }

  let seen = 0;

  for (let index = 0; index < value.length; index++) {
    if (/[\d,]/.test(value[index] ?? '')) {
      seen += 1;

      if (seen === units) {
        return index + 1;
      }
    }
  }

  return value.length;
}

export function MoneyInput({
  id,
  value,
  onChange,
  onBlur,
  disabled = false,
  placeholder,
  autoComplete,
  error = false,
  label,
  className,
}: MoneyInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <input
      ref={inputRef}
      id={id}
      type="text"
      inputMode="decimal"
      disabled={disabled}
      value={value}
      placeholder={placeholder}
      autoComplete={autoComplete}
      aria-label={label}
      aria-invalid={error}
      onChange={(event) => {
        const incoming = event.target.value;
        const caret = event.target.selectionStart ?? incoming.length;
        const units = (incoming.slice(0, caret).match(/[\d,]/g) ?? []).length;
        const next = maskBRL(incoming);

        onChange(next);
        requestAnimationFrame(() => {
          const node = inputRef.current;

          if (!node) {
            return;
          }

          const position = caretFromUnits(next, units);
          node.setSelectionRange(position, position);
        });
      }}
      onBlur={() => {
        const completed = completeBRL(value);

        if (completed !== value) {
          onChange(completed);
        }

        onBlur?.(completed);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          event.currentTarget.blur();
        }
      }}
      className={className}
    />
  );
}
