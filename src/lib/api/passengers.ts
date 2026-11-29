import { apiClient } from './client';

export interface SavedPassenger {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PassengerInput {
  fullName: string;
  email?: string;
  phone?: string;
}

export async function listPassengers(): Promise<SavedPassenger[]> {
  const { data } = await apiClient.get<{ data: SavedPassenger[] }>('/api/v1/me/passengers');
  return data.data;
}

export async function createPassenger(input: PassengerInput): Promise<SavedPassenger> {
  const { data } = await apiClient.post<{ data: SavedPassenger }>('/api/v1/me/passengers', input);
  return data.data;
}

export async function updatePassenger(id: string, input: Partial<PassengerInput>): Promise<SavedPassenger> {
  const { data } = await apiClient.patch<{ data: SavedPassenger }>(`/api/v1/me/passengers/${id}`, input);
  return data.data;
}

export async function deletePassenger(id: string): Promise<void> {
  await apiClient.delete(`/api/v1/me/passengers/${id}`);
}
