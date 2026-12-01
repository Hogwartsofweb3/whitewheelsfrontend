import type { VehicleTypeSummary } from '@/lib/api/vehicle-types';
import type { VehicleLine } from '@/types/booking';

/** How many of each vehicle type the customer picked, keyed by slug. */
export type FleetSelection = Record<string, number>;

export interface FleetLine {
  type: VehicleTypeSummary;
  quantity: number;
}

/** Picked lines (quantity > 0) in catalogue order. */
export function fleetLines(selection: FleetSelection, types: VehicleTypeSummary[] = []): FleetLine[] {
  return types
    .filter((type) => (selection[type.slug] ?? 0) > 0)
    .map((type) => ({ type, quantity: selection[type.slug] }));
}

export function fleetTotals(lines: FleetLine[]) {
  return {
    vehicles: lines.reduce((n, l) => n + l.quantity, 0),
    seats: lines.reduce((n, l) => n + l.quantity * l.type.seatCapacity, 0),
  };
}

/** Lines that ask for more vehicles than the fleet has (null maxQuantity = unlimited). */
export function overLimit(lines: FleetLine[]): FleetLine[] {
  return lines.filter((l) => l.type.maxQuantity !== null && l.quantity > l.type.maxQuantity);
}

/** What the API expects in `vehicles`. */
export function toVehiclesInput(lines: FleetLine[]) {
  return lines.map((l) => ({ vehicleTypeId: l.type.slug, quantity: l.quantity }));
}

/** Rebuilds a selection from a booking's saved fleet. */
export function selectionFromVehicles(vehicles: VehicleLine[] = []): FleetSelection {
  return Object.fromEntries(vehicles.map((v) => [v.slug, v.quantity ?? 0]));
}

/**
 * A sensible starting point: as many of the largest vehicle as fill up, then
 * the smallest single vehicle that seats whoever is left. Respects fleet limits.
 */
export function suggestFleet(groupSize: number, types: VehicleTypeSummary[]): FleetSelection {
  const active = types.filter((t) => t.isActive !== false).sort((a, b) => b.seatCapacity - a.seatCapacity);
  const selection: FleetSelection = {};
  let left = groupSize;
  const room = (t: VehicleTypeSummary) =>
    t.maxQuantity === null ? Infinity : t.maxQuantity - (selection[t.slug] ?? 0);
  const add = (t: VehicleTypeSummary, n: number) => {
    selection[t.slug] = (selection[t.slug] ?? 0) + n;
    left -= n * t.seatCapacity;
  };
  for (const t of active) {
    if (left <= 0) break;
    const fullLoads = Math.min(Math.floor(left / t.seatCapacity), room(t));
    if (fullLoads > 0) add(t, fullLoads);
    // Remainder: the smallest vehicle that still seats everyone left, if any.
    if (left > 0) {
      const fit = [...active].reverse().find((v) => v.seatCapacity >= left && room(v) > 0);
      if (fit) add(fit, 1);
    }
  }
  return selection;
}

/** e.g. "4 × Car · 10 × Toyota Hiace bus (14-seater)". */
export function fleetLabel(
  vehicles: { name: string; slug: string; quantity: number | null }[] | undefined,
  fallback = 'Vehicle pending',
): string {
  if (!vehicles?.length) return fallback;
  return vehicles.map((v) => `${v.quantity ?? '?'} × ${v.name || v.slug}`).join(' · ');
}
