import { apiClient } from './client';

export type ParcelSize = 'small' | 'medium' | 'large';

export interface CourierRequest {
  id: string;
  pickupAddress: string;
  dropoffAddress: string;
  goodsDescription: string;
  sizeCategory: ParcelSize;
  recipientName: string;
  recipientPhone: string;
  status: 'submitted' | 'cancelled';
  /** Always null for now: courier pricing isn't live yet. */
  priceKobo: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminCourierRequest extends CourierRequest {
  requestedBy: { id: string; name: string; email: string; phone: string | null } | null;
}

export interface CreateCourierRequestDto {
  pickupAddress: string;
  dropoffAddress: string;
  goodsDescription: string;
  sizeCategory: ParcelSize;
  recipientName: string;
  recipientPhone: string;
}

export async function createCourierRequest(dto: CreateCourierRequestDto): Promise<CourierRequest> {
  const { data } = await apiClient.post('/api/v1/courier-requests', dto);
  return data.data as CourierRequest;
}

export async function listCourierRequests(): Promise<{ items: CourierRequest[]; total: number }> {
  const { data } = await apiClient.get('/api/v1/courier-requests', { params: { limit: 10 } });
  return data.data as { items: CourierRequest[]; total: number };
}

export async function listAdminCourierRequests(page = 1, limit = 20): Promise<{
  items: AdminCourierRequest[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}> {
  const { data } = await apiClient.get('/api/v1/admin/courier-requests', {
    params: { page, limit },
  });
  return data.data as {
    items: AdminCourierRequest[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/**
 * Normalises Nigerian numbers to E.164 (what the API accepts):
 * "0801 234 5678" -> "+2348012345678", "234801..." -> "+234801...".
 * Returns null if the result still isn't a valid E.164 number.
 */
export function toE164(raw: string): string | null {
  let digits = raw.replace(/[\s\-().]/g, '');
  if (/^0\d{10}$/.test(digits)) digits = `+234${digits.slice(1)}`;
  else if (/^234\d{10}$/.test(digits)) digits = `+${digits}`;
  return /^\+[1-9]\d{7,14}$/.test(digits) ? digits : null;
}
