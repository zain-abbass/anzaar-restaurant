import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  type AdminSessionContext,
  signInAdmin,
  signOutAdmin,
  verifyAdminSession,
} from '@/src/lib/admin/service';
import { getSupabaseBoundaryState, getSupabaseClient } from '@/src/lib/supabase';

export type AdminAuthStatus =
  | 'loading'
  | 'unconfigured'
  | 'unauthenticated'
  | 'unauthorized'
  | 'authenticated';

interface AdminAuthContextValue {
  readonly status: AdminAuthStatus;
  readonly admin: AdminSessionContext | null;
  readonly errorMessage: string | null;
  readonly signIn: (email: string, password: string) => Promise<void>;
  readonly signOut: () => Promise<void>;
  readonly refreshAuth: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({
  children,
}: {
  readonly children: ReactNode;
}) {
  const boundary = getSupabaseBoundaryState();
  const [status, setStatus] = useState<AdminAuthStatus>(() =>
    boundary.status === 'ready' ? 'loading' : 'unconfigured'
  );
  const [admin, setAdmin] = useState<AdminSessionContext | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const refreshAuth = useCallback(async () => {
    const client = getSupabaseClient();
    if (!client) {
      setAdmin(null);
      setStatus('unconfigured');
      return;
    }

    setErrorMessage(null);
    try {
      const {
        data: { session },
      } = await client.auth.getSession();

      if (!session?.user) {
        setAdmin(null);
        setStatus('unauthenticated');
        return;
      }

      const verified = await verifyAdminSession();
      if (!verified) {
        setAdmin(null);
        setStatus('unauthorized');
        setErrorMessage(
          'Your account does not have an active Anzaar admin role.'
        );
        return;
      }

      setAdmin(verified);
      setStatus('authenticated');
    } catch {
      setAdmin(null);
      setStatus('unauthenticated');
      setErrorMessage('Unable to verify administrator session.');
    }
  }, []);

  useEffect(() => {
    void refreshAuth();

    const client = getSupabaseClient();
    if (!client) return;

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange(() => {
      void refreshAuth();
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [refreshAuth]);

  const signIn = useCallback(async (email: string, password: string) => {
    setErrorMessage(null);
    const context = await signInAdmin(email, password);
    setAdmin(context);
    setStatus('authenticated');
  }, []);

  const signOut = useCallback(async () => {
    await signOutAdmin();
    setAdmin(null);
    setErrorMessage(null);
    setStatus(getSupabaseClient() ? 'unauthenticated' : 'unconfigured');
  }, []);

  const value = useMemo<AdminAuthContextValue>(
    () => ({
      status,
      admin,
      errorMessage,
      signIn,
      signOut,
      refreshAuth,
    }),
    [status, admin, errorMessage, signIn, signOut, refreshAuth]
  );

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used inside an AdminAuthProvider');
  }
  return ctx;
}
