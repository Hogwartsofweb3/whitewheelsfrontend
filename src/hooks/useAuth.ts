'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/auth';
import * as authApi from '@/lib/api/auth';
import type { LoginDto, SignupDto, GoogleAuthDto } from '@/types/auth';
import { ROUTES } from '@/lib/constants';

export function useAuth() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading, setAuth, clearAuth } = useAuthStore();

  const login = useCallback(async (dto: LoginDto) => {
    const result = await authApi.login(dto);
    setAuth(result.user, result.accessToken);
    toast.success(`Welcome back, ${result.user.fullName.split(' ')[0]}!`);
    router.push(ROUTES.DASHBOARD);
    return result;
  }, [setAuth, router]);

  const signup = useCallback(async (dto: SignupDto) => {
    const result = await authApi.signup(dto);
    setAuth(result.user, result.accessToken);
    toast.success('Account created! Welcome to White Wheels.');
    router.push(ROUTES.DASHBOARD);
    return result;
  }, [setAuth, router]);

  const googleLogin = useCallback(async (dto: GoogleAuthDto) => {
    const result = await authApi.googleAuth(dto);
    setAuth(result.user, result.accessToken);
    toast.success(`Welcome, ${result.user.fullName.split(' ')[0]}!`);
    router.push(ROUTES.DASHBOARD);
    return result;
  }, [setAuth, router]);

  const logout = useCallback(async () => {
    try { await authApi.logout(); } catch { /* ignore */ }
    clearAuth();
    toast.success('Logged out successfully.');
    router.push(ROUTES.LOGIN);
  }, [clearAuth, router]);

  const logoutAll = useCallback(async () => {
    try {
      const r = await authApi.logoutAll();
      clearAuth();
      toast.success(`Logged out from ${r.revokedSessions} session(s).`);
      router.push(ROUTES.LOGIN);
    } catch (e) { throw e; }
  }, [clearAuth, router]);

  return { user, isAuthenticated, isLoading, login, signup, googleLogin, logout, logoutAll };
}
