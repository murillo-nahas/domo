import type { ReactNode } from 'react';

type ButtonProps = {
  children: ReactNode;
  type?: 'button' | 'submit';
  variant?: 'primary' | 'outline' | 'soft' | 'secondary' | 'danger';
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
};

const variants = {
  primary:
    'h-12 w-full rounded-md bg-accent text-white shadow-button hover:bg-accent-hover',
  outline:
    'h-12 w-full rounded-md border border-border bg-surface text-ink hover:bg-surface-muted',
  soft: 'h-10 w-auto rounded-full bg-accent-soft px-5 text-accent hover:bg-accent-soft/80',
  secondary:
    'h-10 w-auto rounded-full border border-border bg-surface-muted px-5 text-ink hover:bg-track',
  danger:
    'h-12 w-full rounded-md bg-danger-soft text-danger hover:bg-danger-soft/80',
} as const;

export function Button({
  children,
  type = 'button',
  variant = 'primary',
  disabled = false,
  loading = false,
  onClick,
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading}
      onClick={onClick}
      className={`flex items-center justify-center gap-2.5 text-sm font-semibold transition-colors ${variants[variant]} ${isDisabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'}`}
    >
      {children}
    </button>
  );
}
