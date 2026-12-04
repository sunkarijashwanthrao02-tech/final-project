import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import {
  AuthError,
  clearSession,
  loginAccount,
  readSession,
  registerAccount,
  writeSession,
  type Session,
} from './auth-storage';

export const DEMO_SESSION: Session = {
  id: 'demo-student',
  name: 'Aarav Sharma',
  email: 'aarav.demo@careeros.app',
  demo: true,
  at: new Date().toISOString(),
};

interface AuthValue {
  readonly user: Session | null;
  readonly login: (email: string, password: string) => Promise<void>;
  readonly register: (name: string, email: string, password: string) => Promise<void>;
  readonly startDemo: () => void;
  readonly logout: () => void;
}

const AuthContext = createContext<AuthValue | null>(null);

/** Provides the local demo session. Production would swap this for Firebase Auth. */
export function AuthProvider({ children }: { children: ReactNode }): React.JSX.Element {
  const [user, setUser] = useState<Session | null>(() => readSession());

  const login = useCallback(async (email: string, password: string) => {
    setUser(await loginAccount(email, password));
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    setUser(await registerAccount(name, email, password));
  }, []);

  const startDemo = useCallback(() => {
    const session = { ...DEMO_SESSION, at: new Date().toISOString() };
    writeSession(session);
    setUser(session);
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  const value = useMemo<AuthValue>(
    () => ({ user, login, register, startDemo, logout }),
    [user, login, register, startDemo, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Access the auth context; throws when used outside the provider. */
export function useAuth(): AuthValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new AuthError('useAuth must be used inside AuthProvider');
  }
  return context;
}
