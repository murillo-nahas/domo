import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  CreditCard,
  Layers,
  LayoutGrid,
  PanelLeft,
  PanelLeftClose,
  RefreshCw,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import { UserAvatar } from '../components/user-avatar';
import { useSession } from '../hooks/use-session';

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

function NavGroup({
  title,
  links,
  collapsed,
}: {
  title: string;
  links: NavItem[];
  collapsed: boolean;
}) {
  return (
    <div className="flex flex-col gap-1">
      {collapsed ? undefined : (
        <p className="px-3 text-[11px] font-semibold tracking-wide text-muted uppercase">
          {title}
        </p>
      )}
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          title={collapsed ? link.label : undefined}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-accent-soft text-accent'
                : 'text-muted hover:bg-surface-muted hover:text-ink'
            } ${collapsed ? 'justify-center px-0' : ''}`
          }
        >
          <link.icon className="size-5 shrink-0" />
          {collapsed ? undefined : (
            <span className="truncate">{link.label}</span>
          )}
        </NavLink>
      ))}
    </div>
  );
}

export function AppShell() {
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useSession();
  const name = user?.name ?? 'Conta';
  const email = user?.email ?? '';

  return (
    <div className="flex min-h-dvh bg-bg text-ink">
      <aside
        className={`flex shrink-0 flex-col border-r border-border bg-sidebar transition-[width] ${
          collapsed ? 'w-18' : 'w-64'
        }`}
      >
        <div
          className={`flex items-center gap-2 border-b border-border px-3 py-4 ${
            collapsed ? 'flex-col' : 'justify-between'
          }`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src="/domo-logo.png"
              alt=""
              className="size-8 shrink-0 rounded-lg"
            />
            {collapsed ? undefined : (
              <span className="truncate text-base font-extrabold tracking-tight">
                Domo
              </span>
            )}
          </div>
          <button
            type="button"
            aria-expanded={!collapsed}
            aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'}
            onClick={() => setCollapsed((current) => !current)}
            className="cursor-pointer rounded-md p-1.5 text-muted hover:bg-surface-muted hover:text-ink"
          >
            {collapsed ? (
              <PanelLeft className="size-5" />
            ) : (
              <PanelLeftClose className="size-5" />
            )}
          </button>
        </div>
        <nav className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-5">
          <NavGroup
            title="Principal"
            links={primaryLinks}
            collapsed={collapsed}
          />
          <NavGroup
            title="Visão estratégica"
            links={strategyLinks}
            collapsed={collapsed}
          />
        </nav>
        <div className="mt-auto flex flex-col gap-3 border-t border-border p-3">
          {collapsed ? undefined : (
            <div className="rounded-lg bg-surface-muted px-3 py-3">
              <p className="text-xs text-muted">Sobra estimada do mês</p>
              <p className="mt-1 text-lg font-extrabold text-success">R$ —</p>
            </div>
          )}
          <NavLink
            to="/account"
            title={collapsed ? name : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg p-2 transition-colors ${
                isActive ? 'bg-accent-soft' : 'hover:bg-surface-muted'
              } ${collapsed ? 'justify-center' : ''}`
            }
          >
            <UserAvatar name={name} avatarUrl={user?.avatarUrl} />
            {collapsed ? undefined : (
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
      <div className="min-w-0 flex-1 p-6 md:p-8">
        <Outlet />
      </div>
    </div>
  );
}
