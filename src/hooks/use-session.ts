import { createContext, useContext } from 'react';

export type SessionUser = {
  name: string;
  email: string;
  avatarUrl?: string;
};

export type SessionValue = {
  ready: boolean;
  authed: boolean;
  user?: SessionUser;
};

export const SessionContext = createContext<SessionValue | undefined>(
  undefined,
);

export function useSession() {
  const value = useContext(SessionContext);

  if (!value) {
    throw new Error('useSession must be used within AuthProvider');
  }

  return value;
}
