import { create } from 'zustand';
import { refreshSession, setSession } from '@/lib/api/client';
import type { AuthResult } from '@/types/auth';
import type { User } from '@/types/user';

/** Old keys from when tokens were kept in localStorage; removed on start-up. */
const LEGACY_STORAGE_KEYS = ['ww_access_token', 'ww-auth'];

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  /** True until the start-up session check has finished. */
  isLoading: boolean;
}

interface AuthActions {
  /** After login / signup / Google / refresh: keeps the token in memory and the user in state. */
  setAuth: (result: AuthResult) => void;
  clearAuth: () => void;
  /** Restores the session from the httpOnly refresh cookie (call once on app start). */
  initAuth: () => Promise<void>;
}

/**
 * Nothing auth-related is persisted in the browser: the API's httpOnly refresh
 * cookie is the only thing that survives a reload, and initAuth() turns it back
 * into a session. A stale or revoked session therefore never shows as logged in.
 */
export const useAuthStore = create<AuthState & AuthActions>()((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  setAuth: (result) => {
    setSession(result);
    set({ user: result.user, isAuthenticated: true, isLoading: false });
  },

  clearAuth: () => {
    setSession(null);
    set({ user: null, isAuthenticated: false, isLoading: false });
  },

  initAuth: async () => {
    if (typeof window === 'undefined') return;
    for (const key of LEGACY_STORAGE_KEYS) {
      try {
        localStorage.removeItem(key);
      } catch {
        /* storage unavailable */
      }
    }
    // A 401 here just means "not logged in"; refreshSession resolves to null.
    const result = await refreshSession();
    set(
      result
        ? { user: result.user, isAuthenticated: true, isLoading: false }
        : { user: null, isAuthenticated: false, isLoading: false },
    );
  },
}));
