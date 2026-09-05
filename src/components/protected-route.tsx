import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSession } from '../hooks/use-session';

function SessionLoading() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-bg text-muted">
      Entrando…
    </main>
  );
}

export function ProtectedRoute() {
  const { ready, authed } = useSession();
  const location = useLocation();

  if (!ready) {
    return <SessionLoading />;
  }

  if (!authed) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}

export function GuestRoute() {
  const { ready, authed } = useSession();

  if (!ready) {
    return <SessionLoading />;
  }

  if (authed) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
