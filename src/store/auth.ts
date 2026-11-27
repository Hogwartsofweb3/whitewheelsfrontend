import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types/user';

const TOKEN_KEY = 'ww_access_token';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthActions {
  setAuth: (user: User, token: string) => void;
  clearAuth: () => void;
  setLoading: (v: boolean) => void;
  initAuth: () => void;
}

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: true,

      setAuth: (user, accessToken) => {
        if (typeof window !== 'undefined') {
          localStorage.setItem(TOKEN_KEY, accessToken);
        }
        set({ user, accessToken, isAuthenticated: true, isLoading: false });
      },

      clearAuth: () => {
        if (typeof window !== 'undefined') {
          localStorage.removeItem(TOKEN_KEY);
        }
        set({ user: null, accessToken: null, isAuthenticated: false, isLoading: false });
      },

      setLoading: (isLoading) => set({ isLoading }),

      initAuth: () => {
        if (typeof window === 'undefined') { set({ isLoading: false }); return; }
        const token = localStorage.getItem(TOKEN_KEY);
        if (!token) { set({ isLoading: false }); return; }
        set((s) => ({ accessToken: token, isAuthenticated: !!s.user, isLoading: false }));
      },
    }),
    {
      name: 'ww-auth',
      partialize: (s) => ({ user: s.user, accessToken: s.accessToken, isAuthenticated: s.isAuthenticated }),
    }
  )
);
