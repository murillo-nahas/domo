import type { ReactNode } from 'react';

type ButtonProps = {
  children: ReactNode;
  type?: 'button' | 'submit';
  variant?:
    'primary' | 'outline' | 'soft' | 'secondary' | 'danger' | 'dangerFill';
  size?: 'block' | 'pill';
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  onClick?: () => void;
};

const variants = {
  primary: 'bg-accent text-white shadow-button hover:bg-accent-hover',
  outline: 'border border-border bg-surface text-ink hover:bg-surface-muted',
  soft: 'bg-accent-soft text-accent hover:bg-accent-soft/80',
  secondary: 'border border-border bg-surface-muted text-ink hover:bg-track',
  danger: 'bg-danger-soft text-danger hover:bg-danger-soft/80',
  dangerFill: 'bg-danger text-white hover:bg-danger/90',
} as const;

const sizes = {
  block: 'h-12 w-full rounded-[8px]',
  pill: 'h-10 w-auto rounded-[8px] px-5',
} as const;

export function Button({
  children,
  type = 'button',
  variant = 'primary',
  size = variant === 'soft' || variant === 'secondary' ? 'pill' : 'block',
  disabled = false,
  loading = false,
  className,
  onClick,
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading}
      onClick={onClick}
      className={`flex items-center justify-center gap-2.5 text-sm font-semibold transition-colors ${sizes[size]} ${variants[variant]} ${isDisabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'} ${className ?? ''}`}
    >
      {children}
    </button>
  );
}
