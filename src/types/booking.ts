export type VehicleType = 'car' | 'bus_hiace' | 'bus_coaster' | 'bike';
export type TripType = 'one_way' | 'round_trip';
export type TripStatus = 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
export type BookingType = 'ride' | 'courier';

export interface Participant { id: string; fullName: string; email?: string; phone?: string; }

export interface Booking {
  id: string; type: BookingType; tripType: TripType; status: TripStatus;
  vehicleId: string; pickupLocation: string; dropoffLocation: string;
  pickupDate: string; dropoffDate?: string;
  groupSize: number; participants: Participant[];
  totalAmount: number; amountPaid: number;
  organizerId: string; driverId?: string;
  deliveryCode?: string; createdAt: string; updatedAt: string;
}

export interface CreateBookingDto {
  type: BookingType; tripType: TripType;
  pickupLocation: string; dropoffLocation: string;
  pickupDate: string; dropoffDate?: string;
  groupSize: number; vehicleId: string;
  participants?: Omit<Participant, 'id'>[];
}

export const FLEET = [
  { type: 'car'        as VehicleType, name: 'Toyota Camry',   maxCapacity: 4,  icon: '🚗', description: 'Comfortable sedan for up to 4 passengers', minSize: 1 },
  { type: 'bus_hiace'  as VehicleType, name: 'Toyota Hiace',   maxCapacity: 18, icon: '🚐', description: 'Spacious minibus for groups up to 18', minSize: 5 },
  { type: 'bus_coaster'as VehicleType, name: 'Toyota Coaster', maxCapacity: 30, icon: '🚌', description: 'Large coach for groups up to 30', minSize: 19 },
  { type: 'bike'       as VehicleType, name: 'Courier Bike',   maxCapacity: 1,  icon: '🏍️', description: 'Fast parcel delivery — 1 parcel per trip', minSize: 1 },
] as const;
