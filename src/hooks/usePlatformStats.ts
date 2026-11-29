'use client';
import { useQuery } from '@tanstack/react-query';
import { listVehicleTypes } from '@/lib/api/vehicle-types';

/** Trips can end in any of Nigeria's 36 states or the FCT. */
const DESTINATION_STATES = 36;

/** Used until the API answers (or if it is unreachable): the seeded fleet. */
const FALLBACK = { vehicleTypes: 3, largestSeats: 28 };

export interface PlatformStat {
  value: string;
  /** Smaller text after the value, e.g. "+ FCT". */
  suffix?: string;
  label: string;
}

/**
 * Marketing stats that stay true: the vehicle-type count and the largest seat
 * capacity come from the live fleet, so they follow whatever admins configure.
 */
export function usePlatformStats(): PlatformStat[] {
  const { data } = useQuery({
    queryKey: ['vehicle-types', 'public'],
    queryFn: listVehicleTypes,
    staleTime: 10 * 60 * 1000,
    retry: false,
  });
  const vehicleTypes = data?.length || FALLBACK.vehicleTypes;
  const largestSeats = data?.length
    ? Math.max(...data.map((t) => t.seatCapacity))
    : FALLBACK.largestSeats;

  return [
    { value: String(vehicleTypes), label: 'Vehicle Types' },
    { value: String(largestSeats), label: 'Seats in Our Largest Coach' },
    { value: String(DESTINATION_STATES), suffix: '+ FCT', label: 'States You Can Reach' },
  ];
}
