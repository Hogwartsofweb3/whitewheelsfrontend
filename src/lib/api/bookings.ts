import { apiClient } from './client';
import type { Booking, CreateBookingDto } from '@/types/booking';

export interface BookingsQuery {
  page?: number;
  limit?: number;
  status?: string;
}

export async function createBooking(dto: CreateBookingDto) {
  // Wire to backend endpoint once available (POST /api/v1/bookings)
  const res = await apiClient.post<{ success: boolean; data: Booking; message: string }>(
    '/api/v1/bookings',
    dto
  );
  return res.data;
}

export async function listBookings(query?: BookingsQuery) {
  const res = await apiClient.get<{
    success: boolean;
    data: { items: Booking[]; total: number; page: number; limit: number };
  }>('/api/v1/bookings', { params: query });
  return res.data;
}

export async function getBooking(id: string) {
  const res = await apiClient.get<{ success: boolean; data: Booking }>(
    `/api/v1/bookings/${id}`
  );
  return res.data;
}

export async function cancelBooking(id: string) {
  const res = await apiClient.patch<{ success: boolean; message: string }>(
    `/api/v1/bookings/${id}/cancel`
  );
  return res.data;
}
