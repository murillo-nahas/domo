import type { ReactNode } from 'react';
import { MoneyInput } from './money-input';

type FieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: 'text' | 'email' | 'password' | 'money' | 'count';
  placeholder?: string;
  autoComplete?: string;
  error?: string;
};

export function Field({
  id,
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  autoComplete,
  error,
}: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm text-muted">
        {label}
      </label>
      {type === 'money' ? (
        <MoneyInput
          id={id}
          value={value}
          placeholder={placeholder}
          autoComplete={autoComplete}
          error={Boolean(error)}
          onChange={onChange}
          className={`h-11 rounded-md border bg-surface px-3 text-ink outline-none placeholder:text-muted/70 focus:border-accent ${error ? 'border-danger' : 'border-border'}`}
        />
      ) : (
        <input
          id={id}
          type={type === 'count' ? 'text' : type}
          inputMode={type === 'count' ? 'numeric' : undefined}
          value={value}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          onChange={(event) =>
            onChange(
              type === 'count'
                ? event.target.value.replace(/\D/g, '')
                : event.target.value,
            )
          }
          className={`h-11 rounded-md border bg-surface px-3 text-ink outline-none placeholder:text-muted/70 focus:border-accent ${error ? 'border-danger' : 'border-border'}`}
        />
      )}
      {error ? <p className="text-sm text-danger">{error}</p> : undefined}
    </div>
  );
}

type SelectProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
  disabled?: boolean;
  error?: string;
};

export function Select({
  id,
  label,
  value,
  onChange,
  children,
  disabled = false,
  error,
}: SelectProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm text-muted">
        {label}
      </label>
      <select
        id={id}
        value={value}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        onChange={(event) => onChange(event.target.value)}
        className={`h-11 rounded-md border bg-surface px-3 text-ink outline-none focus:border-accent disabled:cursor-not-allowed disabled:opacity-70 ${error ? 'border-danger' : 'border-border'}`}
      >
        {children}
      </select>
      {error ? <p className="text-sm text-danger">{error}</p> : undefined}
    </div>
  );
}
