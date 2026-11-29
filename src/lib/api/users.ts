import { apiClient } from './client';
import type { User, UserRole, UserStatus, PaginatedUsers } from '@/types/user';

interface ListParams {
  page?: number; limit?: number; role?: UserRole;
  status?: UserStatus; search?: string; order?: 'asc' | 'desc';
}

interface CreateUserDto {
  email: string; password: string; fullName: string; phone: string; role: Extract<UserRole, 'admin' | 'sub_admin' | 'staff'>;
}

export interface UpdateProfileDto {
  fullName?: string;
  phone?: string | null;
}

export async function updateMyProfile(dto: UpdateProfileDto): Promise<User> {
  const { data } = await apiClient.patch('/api/v1/users/me', dto);
  return data.data as User;
}

export async function createUser(dto: CreateUserDto): Promise<User> {
  const { data } = await apiClient.post('/api/v1/users', dto);
  return data.data as User;
}

export async function listUsers(params: ListParams = {}): Promise<PaginatedUsers> {
  const { data } = await apiClient.get('/api/v1/users', { params });
  return data.data as PaginatedUsers;
}

export async function changeRole(id: string, role: UserRole): Promise<User> {
  const { data } = await apiClient.patch(`/api/v1/users/${id}/role`, { role });
  return data.data as User;
}

export async function changeStatus(id: string, status: UserStatus): Promise<User> {
  const { data } = await apiClient.patch(`/api/v1/users/${id}/status`, { status });
  return data.data as User;
}
