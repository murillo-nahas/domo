import { Navigate, NavLink, Outlet, Route, Routes } from 'react-router-dom';
import { GuestRoute, ProtectedRoute } from './components/protected-route';
import { AuthProvider } from './components/auth-provider';
import { Account } from './pages/account';
import { Cards } from './pages/cards';
import { Fixed } from './pages/fixed';
import { Home } from './pages/home';
import { Installments } from './pages/installments';
import { AuthCallback } from './pages/auth-callback';
import { Login } from './pages/login';
import { Register } from './pages/register';
import { Savings } from './pages/savings';

const links = [
  { to: '/', label: 'Home' },
  { to: '/installments', label: 'Installments' },
  { to: '/cards', label: 'Cards' },
  { to: '/fixed', label: 'Fixed' },
  { to: '/savings', label: 'Savings' },
  { to: '/account', label: 'Account' },
] as const;

function AppShell() {
  return (
    <div className="min-h-dvh bg-bg text-ink">
      <nav className="flex flex-wrap gap-3 border-b border-border bg-surface px-5 py-3 text-sm">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/'}
            className={({ isActive }) =>
              isActive ? 'font-semibold text-accent' : 'text-muted'
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
      <div className="p-5">
        <Outlet />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route path="/" element={<Home />} />
            <Route path="/installments" element={<Installments />} />
            <Route path="/cards" element={<Cards />} />
            <Route path="/fixed" element={<Fixed />} />
            <Route path="/savings" element={<Savings />} />
            <Route path="/account" element={<Account />} />
          </Route>
        </Route>
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
