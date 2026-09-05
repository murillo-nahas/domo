import { createContext, useContext } from 'react';

export type SessionValue = {
  ready: boolean;
  authed: boolean;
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
