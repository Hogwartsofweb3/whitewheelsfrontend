import { apiClient } from './client';
import type { QuoteLineItem, TripType } from '@/types/booking';

export interface StateOption {
  slug: string;
  name: string;
  canBeOrigin: boolean;
}

export interface PricingRuleInput {
  baseRatePerDayWithinRegionKobo: number;
  baseRatePerDayOutstationKobo: number;
  perKmRateKobo: number;
  overtimePerHourKobo: number;
  outOfRegionSurchargeKobo: number;
  kmPerLitre: number;
  fuelType: 'petrol' | 'diesel';
}

export interface PricingRule extends PricingRuleInput {
  vehicleTypeId: string;
  vehicleTypeSlug: string;
  vehicleTypeName: string;
  configured: boolean;
  version?: number;
  updatedAt?: string;
}

export interface StateDistance {
  originState: string;
  destinationState: string;
  distanceKm: number;
  approximate: boolean;
  updatedAt: string;
}

export interface PriceEstimate {
  id: null;
  vehicleTypeId: string;
  currency: 'NGN';
  lineItems: QuoteLineItem[];
  adjustments: unknown[];
  subtotalKobo: number;
  adjustmentsKobo: number;
  serviceFeeKobo: number;
  taxKobo: number;
  totalKobo: number;
  schedule: Record<string, unknown>;
  peakDays: unknown[];
  lockedUntil: null;
  status: 'estimate';
  createdAt: null;
}

export async function listStates(): Promise<StateOption[]> {
  const { data } = await apiClient.get<{ data: StateOption[] }>('/api/v1/locations/states');
  return data.data;
}

export async function getPublicRates(idOrSlug: string) {
  const { data } = await apiClient.get<{ data: {
    vehicleTypeId: string;
    currency: 'NGN';
    baseRatePerDayWithinRegionKobo: number;
    baseRatePerDayOutstationKobo: number;
    perKmRateKobo: number;
    overtimePerHourKobo: number;
  } }>(`/api/v1/vehicle-types/${encodeURIComponent(idOrSlug)}/rates`);
  return data.data;
}

export async function estimatePrice(input: {
  /** The fleet to price, one line per vehicle type (id or slug). */
  vehicles: { vehicleTypeId: string; quantity: number }[];
  tripType: TripType;
  originState: string;
  destinationState: string;
  pickupDate: string;
  returnDate?: string;
}): Promise<PriceEstimate> {
  const { data } = await apiClient.post<{ data: PriceEstimate }>('/api/v1/pricing/estimate', input);
  return data.data;
}

export async function listPricingRules(): Promise<PricingRule[]> {
  const { data } = await apiClient.get<{ data: PricingRule[] }>('/api/v1/admin/pricing-rules');
  return data.data;
}

export async function savePricingRule(vehicleTypeId: string, input: PricingRuleInput): Promise<PricingRule> {
  const { data } = await apiClient.put<{ data: PricingRule }>(
    `/api/v1/admin/pricing-rules/${vehicleTypeId}`,
    input,
  );
  return data.data;
}

export async function listStateDistances(originState?: string): Promise<StateDistance[]> {
  const { data } = await apiClient.get<{ data: StateDistance[] }>('/api/v1/admin/state-distances', {
    params: originState ? { originState } : {},
  });
  return data.data;
}

export async function saveStateDistance(input: {
  originState: string;
  destinationState: string;
  distanceKm: number;
}): Promise<StateDistance> {
  const { data } = await apiClient.put<{ data: StateDistance }>('/api/v1/admin/state-distances', input);
  return data.data;
}
