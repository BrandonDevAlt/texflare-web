import { createContext, useContext } from 'react';
import type { SessionUser } from './session.schema';

export type SessionState =
  | { status: 'loading'; user: null }
  | { status: 'anonymous'; user: null }
  | { status: 'error'; user: null; retry: () => void }
  | { status: 'authenticated'; user: SessionUser };

export const SessionContext = createContext<SessionState | undefined>(
  undefined,
);

export function useSession(): SessionState {
  const value = useContext(SessionContext);
  if (!value) {
    throw new Error('useSession must be used inside SessionProvider');
  }
  return value;
}
