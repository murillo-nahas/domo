import { useEffect, useState, type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

type ProtectedRouteProps = {
  children: ReactNode;
};

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const [ready, setReady] = useState(() => !supabase);
  const [authed, setAuthed] = useState(() => !supabase);

  useEffect(() => {
    if (!supabase) {
      return;
    }

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        setAuthed(!error && Boolean(data.session));
        setReady(true);
      })
      .catch(() => {
        setAuthed(false);
        setReady(true);
      });

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthed(Boolean(session));
    });

    return () => {
      data.subscription.unsubscribe();
    };
  }, []);

  if (!ready) {
    return undefined;
  }

  if (!authed) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
