import { Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { Account } from './pages/account';
import { Cards } from './pages/cards';
import { Fixed } from './pages/fixed';
import { Home } from './pages/home';
import { Installments } from './pages/installments';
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
  { to: '/login', label: 'Login' },
  { to: '/register', label: 'Register' },
] as const;

export default function App() {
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
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/installments" element={<Installments />} />
          <Route path="/cards" element={<Cards />} />
          <Route path="/fixed" element={<Fixed />} />
          <Route path="/savings" element={<Savings />} />
          <Route path="/account" element={<Account />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}
