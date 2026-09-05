import { useEffect, useState, type ReactNode } from 'react';
import { SessionContext } from '../hooks/use-session';
import { supabase } from '../lib/supabase';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(() => !supabase);
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    if (!supabase) {
      return;
    }

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setAuthed(Boolean(session));

      if (
        event === 'INITIAL_SESSION' ||
        event === 'SIGNED_IN' ||
        event === 'SIGNED_OUT'
      ) {
        setReady(true);
      }
    });

    return () => {
      data.subscription.unsubscribe();
    };
  }, []);

  return (
    <SessionContext.Provider value={{ ready, authed }}>
      {children}
    </SessionContext.Provider>
  );
}
