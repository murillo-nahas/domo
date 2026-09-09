import { useEffect, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { SessionContext, type SessionUser } from '../hooks/use-session';
import { supabase } from '../lib/supabase';

function sessionUserFrom(user: User | undefined): SessionUser | undefined {
  if (!user) {
    return undefined;
  }

  const metadata = user.user_metadata;
  const name =
    (typeof metadata.name === 'string' && metadata.name) ||
    (typeof metadata.full_name === 'string' && metadata.full_name) ||
    user.email?.split('@')[0] ||
    'Conta';
  const email = user.email ?? '';
  const rawAvatar =
    (typeof metadata.avatar_url === 'string' && metadata.avatar_url) ||
    (typeof metadata.picture === 'string' && metadata.picture) ||
    undefined;
  const avatarUrl = rawAvatar?.startsWith('https://') ? rawAvatar : undefined;

  return { name, email, avatarUrl };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(() => !supabase);
  const [authed, setAuthed] = useState(false);
  const [user, setUser] = useState<SessionUser>();

  useEffect(() => {
    if (!supabase) {
      return;
    }

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setAuthed(Boolean(session));
      setUser(sessionUserFrom(session?.user));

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
    <SessionContext.Provider value={{ ready, authed, user }}>
      {children}
    </SessionContext.Provider>
  );
}
