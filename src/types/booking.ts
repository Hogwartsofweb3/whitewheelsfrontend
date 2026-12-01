export type VehicleType = 'car' | 'bus_hiace' | 'bus_hiace_18' | 'bus_coaster' | 'bike';
export type TripType = 'one_way' | 'round_trip';
export type TripStatus =
  | 'draft'
  | 'pending_payment'
  | 'partially_paid'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'expired';
export type BookingType = 'ride' | 'courier';

export interface Participant { id: string; fullName: string; email?: string; phone?: string; }

/** One vehicle type in a booking's fleet. */
export interface VehicleLine {
  vehicleTypeId: string;
  slug: string;
  name: string;
  seatCapacity: number;
  quantity: number | null;
}

export interface Booking {
  id: string;
  reference: string;
  type: BookingType;
  tripType: TripType | null;
  status: TripStatus;
  /** The whole fleet, one line per vehicle type (also filled for single-type bookings). */
  vehicles?: VehicleLine[];
  /** Only set when the fleet has a single vehicle type. */
  vehicleTypeId: string | null;
  vehicleType: { slug: string; name: string; seatCapacity: number } | null;
  pickupLocation: string | null;
  dropoffLocation: string | null;
  pickupDate: string | null;
  returnDate?: string | null;
  pickupMode?: string | null;
  originState?: string | null;
  destinationState?: string | null;
  quantity?: number | null;
  groupSize: number | null;
  passengerCountConfirmed?: boolean;
  participants?: Participant[];
  totalAmount: number;
  amountPaid: number;
  createdAt: string;
}

export interface AdminBookingRow {
  id: string;
  reference: string;
  status: TripStatus;
  paymentStatus: string;
  type: BookingType;
  tripType: string | null;
  customer: { name: string; email: string | null; phone: string | null };
  vehicleType: { slug: string; name: string } | null;
  vehicles?: VehicleLine[];
  vehicleSummary?: string;
  quantity: number | null;
  groupSize: number | null;
  pickupLocation: string | null;
  dropoffLocation: string | null;
  route: { originState: string | null; destinationState: string | null };
  pickupDate: string | null;
  totalAmount: number;
  amountPaid: number;
  amountRefunded: number;
  balanceDue: number;
  createdByStaff: boolean;
  belowTargetMargin: boolean;
  createdAt: string;
}

export interface AdminBookingDetail {
  booking: {
    id: string;
    reference: string;
    type: BookingType;
    tripType: string | null;
    status: TripStatus;
    paymentStatus: string;
    customer: { name: string; email: string | null; phone: string | null };
    vehicleType: { slug: string; name: string; seatCapacity: number } | null;
    vehicles?: VehicleLine[];
    quantity: number | null;
    originState: string | null;
    destinationState: string | null;
    pickupLocation: string | null;
    dropoffLocation: string | null;
    pickupDate: string | null;
    returnDate: string | null;
    pickupMode: string | null;
    groupSize: number | null;
    passengerCountConfirmed: boolean;
    participants: { id: string; fullName: string; email: string | null; phone: string | null }[];
    totalAmount: number;
    amountPaid: number;
    amountRefunded: number;
    balanceDue: number;
    estimatedCost: number | null;
    estimatedMarginPercent: number | null;
    belowTargetMargin: boolean;
    cancellationReason: string | null;
    createdAt: string;
    statusHistory: { from: string | null; to: string; at: string; actorId: string | null; reason: string | null }[];
  };
  quote: {
    totalKobo: number;
    subtotalKobo: number;
    adjustmentsKobo: number;
    serviceFeeKobo: number;
    taxKobo: number;
    lineItems: QuoteLineItem[];
    internalCost: { driverKobo: number; fuelKobo: number; allowanceKobo: number; totalKobo: number };
    marginPercent: number;
    belowTargetMargin: boolean;
  } | null;
  payments: {
    id: string;
    reference: string;
    provider: string;
    type: string;
    channel: string | null;
    amountKobo: number;
    status: string;
    paidAt: string | null;
    failureReason: string | null;
    offline: { method: string; externalReference: string | null; note: string | null } | null;
    createdAt: string;
  }[];
  refunds: {
    id: string;
    reference: string;
    amountKobo: number;
    status: string;
    basis: string;
    reason: string;
    createdAt: string;
    processedAt: string | null;
  }[];
  statusHistory: { from: string | null; to: string; at: string; actorId: string | null; reason: string | null }[];
  auditTrail: { id: string; event: string; actorId: string | null; metadata: Record<string, unknown>; createdAt: string }[];
}

export interface QuoteLineItem {
  code: string;
  label: string;
  amountKobo: number;
  unitLabel: string;
  units: number;
  vehicles: number;
  /** Which vehicle type the line is for (mixed-fleet quotes). */
  vehicleType?: { slug: string; name: string };
}

export interface CreateBookingDto {
  type: BookingType;
  tripType: TripType;
  /** The fleet, e.g. [{ vehicleTypeId: 'car', quantity: 4 }, { vehicleTypeId: 'bus_hiace_18', quantity: 10 }]. */
  vehicles?: { vehicleTypeId: string; quantity: number }[];
  /** Older single-type alternative to `vehicles`. */
  vehicleTypeId?: string;
  quantity?: number;
  originState: string;
  destinationState: string;
  pickupLocation: string;
  dropoffLocation: string;
  pickupDate: string;
  returnDate?: string | null;
  pickupMode?: 'one_way' | 'round_trip_wait' | 'drop_and_return_later';
  groupSize: number;
  passengerCountConfirmed: boolean;
  participants?: Omit<Participant, 'id'>[];
}

export const FLEET = [
  { type: 'car'        as VehicleType, name: 'Toyota Camry',   maxCapacity: 4,  icon: '🚗', description: 'Comfortable sedan for up to 4 passengers', minSize: 1 },
  { type: 'bus_hiace'  as VehicleType, name: 'Toyota Hiace (14-seater)', maxCapacity: 14, icon: '🚐', description: '14-seat minibus; request multiple vehicles for larger groups', minSize: 5 },
  { type: 'bus_hiace_18' as VehicleType, name: 'Toyota Hiace (18-seater)', maxCapacity: 18, icon: '🚐', description: '18-seat high-roof minibus; request multiple vehicles for larger groups', minSize: 5 },
  { type: 'bus_coaster'as VehicleType, name: 'Toyota Coaster', maxCapacity: 28, icon: '🚌', description: '28-seat coach; request multiple vehicles for larger groups', minSize: 19 },
  { type: 'bike'       as VehicleType, name: 'Courier Bike',   maxCapacity: 1,  icon: '🏍️', description: 'Fast parcel delivery — 1 parcel per trip', minSize: 1 },
] as const;
