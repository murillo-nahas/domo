import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  CreditCard,
  Layers,
  LayoutGrid,
  Menu,
  PanelLeft,
  PanelLeftClose,
  RefreshCw,
  TrendingUp,
  X,
  type LucideIcon,
} from 'lucide-react';
import { UserAvatar } from '../components/user-avatar';
import { useMonthLeftover } from '../hooks/use-month-leftover';
import { useSession } from '../hooks/use-session';
import { formatBRL } from '../lib/money';

type NavItem = {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
};

const primaryLinks: NavItem[] = [
  { to: '/', label: 'Visão geral', icon: LayoutGrid, end: true },
  { to: '/installments', label: 'Parcelas', icon: Layers },
  { to: '/cards', label: 'Cartões', icon: CreditCard },
];

const strategyLinks: NavItem[] = [
  { to: '/fixed', label: 'Fixas e assinaturas', icon: RefreshCw },
  { to: '/savings', label: 'Aportes e reserva', icon: TrendingUp },
];

function leftoverLabel(netCents: number | undefined, ready: boolean) {
  if (!ready || netCents === undefined) {
    return 'R$ —';
  }

  return `R$ ${formatBRL(netCents)}`;
}

function leftoverTone(netCents: number | undefined, ready: boolean) {
  if (!ready || netCents === undefined || netCents >= 0) {
    return 'text-success';
  }

  return 'text-danger';
}

function NavGroup({
  title,
  links,
  compact,
  onNavigate,
}: {
  title: string;
  links: NavItem[];
  compact: boolean;
  onNavigate: () => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      {compact ? undefined : (
        <p className="px-3 text-[11px] font-semibold tracking-wide text-muted uppercase">
          {title}
        </p>
      )}
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          title={compact ? link.label : undefined}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-accent-soft text-accent'
                : 'text-muted hover:bg-surface-muted hover:text-ink'
            } ${compact ? 'justify-center px-0' : ''}`
          }
        >
          <link.icon className="size-5 shrink-0" />
          {compact ? undefined : <span className="truncate">{link.label}</span>}
        </NavLink>
      ))}
    </div>
  );
}

function LeftoverCard({
  netCents,
  ready,
}: {
  netCents?: number;
  ready: boolean;
}) {
  return (
    <div className="rounded-lg bg-surface-muted px-3 py-3">
      <p className="text-xs text-muted">Sobra estimada do mês</p>
      <p
        className={`mt-1 text-lg font-extrabold ${leftoverTone(netCents, ready)}`}
      >
        {leftoverLabel(netCents, ready)}
      </p>
    </div>
  );
}

export function AppShell() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useSession();
  const leftover = useMonthLeftover();
  const compact = collapsed && !mobileOpen;
  const name = user?.name ?? 'Conta';
  const email = user?.email ?? '';

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    }

    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', handleKey);
    };
  }, [mobileOpen]);

  return (
    <div className="flex h-dvh overflow-hidden bg-bg text-ink">
      {mobileOpen ? (
        <button
          type="button"
          aria-label="Fechar menu"
          className="fixed inset-0 z-30 bg-ink/40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      ) : undefined}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-dvh w-64 shrink-0 flex-col border-r border-border bg-sidebar transition-[transform,width] duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } md:static md:translate-x-0 ${collapsed ? 'md:w-[4.5rem]' : 'md:w-64'}`}
      >
        <div
          className={`flex shrink-0 items-center gap-2 border-b border-border px-3 py-4 ${
            compact ? 'flex-col' : 'justify-between'
          }`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src="/domo-logo.png"
              alt=""
              className="size-8 shrink-0 rounded-lg"
            />
            {compact ? undefined : (
              <span className="truncate text-base font-extrabold tracking-tight">
                Domo
              </span>
            )}
          </div>
          <button
            type="button"
            aria-label="Fechar menu"
            onClick={() => setMobileOpen(false)}
            className="cursor-pointer rounded-md p-1.5 text-muted hover:bg-surface-muted hover:text-ink md:hidden"
          >
            <X className="size-5" />
          </button>
          <button
            type="button"
            aria-expanded={!collapsed}
            aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'}
            onClick={() => setCollapsed((current) => !current)}
            className="hidden cursor-pointer rounded-md p-1.5 text-muted hover:bg-surface-muted hover:text-ink md:inline-flex"
          >
            {collapsed ? (
              <PanelLeft className="size-5" />
            ) : (
              <PanelLeftClose className="size-5" />
            )}
          </button>
        </div>
        <nav className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-3 py-5">
          <NavGroup
            title="Principal"
            links={primaryLinks}
            compact={compact}
            onNavigate={() => setMobileOpen(false)}
          />
          <NavGroup
            title="Visão estratégica"
            links={strategyLinks}
            compact={compact}
            onNavigate={() => setMobileOpen(false)}
          />
        </nav>
        <div className="mt-auto flex shrink-0 flex-col gap-3 border-t border-border p-3">
          {compact ? undefined : (
            <LeftoverCard netCents={leftover.netCents} ready={leftover.ready} />
          )}
          <NavLink
            to="/account"
            title={compact ? name : undefined}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg p-2 transition-colors ${
                isActive ? 'bg-accent-soft' : 'hover:bg-surface-muted'
              } ${compact ? 'justify-center' : ''}`
            }
          >
            <UserAvatar name={name} avatarUrl={user?.avatarUrl} />
            {compact ? undefined : (
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">
                  {name}
                </span>
                {email ? (
                  <span className="block truncate text-xs text-muted">
                    {email}
                  </span>
                ) : undefined}
              </span>
            )}
          </NavLink>
        </div>
      </aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-sidebar px-4 py-3 md:hidden">
          <button
            type="button"
            aria-label="Abrir menu"
            onClick={() => setMobileOpen(true)}
            className="cursor-pointer rounded-md p-1.5 text-muted hover:bg-surface-muted hover:text-ink"
          >
            <Menu className="size-5" />
          </button>
          <span className="text-sm font-extrabold tracking-tight">Domo</span>
          <p
            className={`text-sm font-extrabold ${leftoverTone(leftover.netCents, leftover.ready)}`}
          >
            {leftoverLabel(leftover.netCents, leftover.ready)}
          </p>
        </header>
        <div className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
