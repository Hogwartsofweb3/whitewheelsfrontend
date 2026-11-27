import { apiClient } from './client';
import type { AuthResult, LoginDto, SignupDto, GoogleAuthDto } from '@/types/auth';
import type { User } from '@/types/user';

export async function login(dto: LoginDto): Promise<AuthResult> {
  const { data } = await apiClient.post('/api/v1/auth/login', dto);
  return data.data as AuthResult;
}

export async function signup(dto: SignupDto): Promise<AuthResult> {
  const { data } = await apiClient.post('/api/v1/auth/signup', dto);
  return data.data as AuthResult;
}

export async function googleAuth(dto: GoogleAuthDto): Promise<AuthResult> {
  const { data } = await apiClient.post('/api/v1/auth/google', dto);
  return data.data as AuthResult;
}

export async function refresh(): Promise<AuthResult> {
  const { data } = await apiClient.post('/api/v1/auth/refresh', {});
  return data.data as AuthResult;
}

export async function logout(): Promise<void> {
  await apiClient.post('/api/v1/auth/logout');
}

export async function logoutAll(): Promise<{ revokedSessions: number }> {
  const { data } = await apiClient.post('/api/v1/auth/logout-all');
  return data.data;
}

export async function me(): Promise<User> {
  const { data } = await apiClient.get('/api/v1/auth/me');
  return data.data as User;
}
