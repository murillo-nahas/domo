import type { ReactNode } from 'react';

type PageHeaderProps = {
  title: string;
  description: string;
  action?: ReactNode;
};

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <header className="flex items-start justify-between gap-4">
      <div>
        <h1 className="text-[1.75rem] font-extrabold tracking-tight">
          {title}
        </h1>
        <p className="mt-1 text-muted">{description}</p>
      </div>
      {action}
    </header>
  );
}
