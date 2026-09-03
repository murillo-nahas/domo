import { Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Account } from './pages/Account';
import { Cards } from './pages/Cards';
import { Fixed } from './pages/Fixed';
import { Home } from './pages/Home';
import { Installments } from './pages/Installments';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Savings } from './pages/Savings';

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
          <Route
            path="/installments"
            element={
              <ProtectedRoute>
                <Installments />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cards"
            element={
              <ProtectedRoute>
                <Cards />
              </ProtectedRoute>
            }
          />
          <Route
            path="/fixed"
            element={
              <ProtectedRoute>
                <Fixed />
              </ProtectedRoute>
            }
          />
          <Route
            path="/savings"
            element={
              <ProtectedRoute>
                <Savings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/account"
            element={
              <ProtectedRoute>
                <Account />
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}
