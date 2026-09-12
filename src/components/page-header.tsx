import type { ReactNode } from 'react';

type PageHeaderProps = {
  title: string;
  description: string;
  action?: ReactNode;
};

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-[1.75rem]">
          {title}
        </h1>
        <p className="mt-1 text-muted">{description}</p>
      </div>
      {action ? <div className="shrink-0">{action}</div> : undefined}
    </header>
  );
}
