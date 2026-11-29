import { create } from 'zustand';
import type { BookingType, TripType, Participant } from '@/types/booking';

interface BookingFormState {
  step: number;
  bookingType: BookingType | null;
  tripType: TripType | null;
  selectedVehicle: string | null;
  groupSize: number;
  pickupLocation: string;
  dropoffLocation: string;
  originState: string;
  destinationState: string;
  pickupDate: string | null;
  dropoffDate: string | null;
  parcelDescription: string;
  participants: Omit<Participant, 'id'>[];
}

interface BookingFormActions {
  nextStep: () => void;
  prevStep: () => void;
  setField: <K extends keyof BookingFormState>(key: K, value: BookingFormState[K]) => void;
  addParticipant: (p: Omit<Participant, 'id'>) => void;
  removeParticipant: (index: number) => void;
  reset: () => void;
}

const initialState: BookingFormState = {
  step: 1,
  bookingType: null,
  tripType: null,
  selectedVehicle: null,
  groupSize: 1,
  pickupLocation: '',
  dropoffLocation: '',
  originState: '',
  destinationState: '',
  pickupDate: null,
  dropoffDate: null,
  parcelDescription: '',
  participants: [],
};

export const useBookingStore = create<BookingFormState & BookingFormActions>()((set) => ({
  ...initialState,
  nextStep: () => set((s) => ({ step: Math.min(s.step + 1, 4) })),
  prevStep: () => set((s) => ({ step: Math.max(s.step - 1, 1) })),
  setField: (key, value) => set({ [key]: value } as Partial<BookingFormState>),
  addParticipant: (p) => set((s) => ({ participants: [...s.participants, p] })),
  removeParticipant: (i) => set((s) => ({ participants: s.participants.filter((_, idx) => idx !== i) })),
  reset: () => set(initialState),
}));
