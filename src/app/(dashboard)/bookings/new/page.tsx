'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Package,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useBookingStore } from '@/store/booking';
import { ROUTES } from '@/lib/constants';
import { createBooking } from '@/lib/api/bookings';
import { extractApiError } from '@/lib/api/client';
import {
  estimatePrice,
  getPublicRates,
  listStates,
  type PriceEstimate,
} from '@/lib/api/pricing';
import {
  getPublicVehicleType,
  getVehicleAvailability,
  getVehicleImages,
  listVehicleTypes,
} from '@/lib/api/vehicle-types';
import { formatCurrency } from '@/lib/utils';

const MAX_PASSENGERS = 500;
const STEP_LABELS = ['Trip Type', 'Vehicle', 'Route & Date', 'Review'];

function Steps({ current }: { current: number }) {
  return (
    <div className="mb-10 flex items-center gap-2">
      {STEP_LABELS.map((label, index) => {
        const step = index + 1;
        const done = step < current;
        const active = step === current;
        return (
          <div key={label} className="flex flex-1 items-center gap-2">
            <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-all ${
              done ? 'bg-gold text-black' : active ? 'border-2 border-gold bg-gold/20 text-gold' : 'border border-border bg-surface text-gray-500'
            }`}>{done ? <Check size={14} /> : step}</div>
            <span className={`hidden text-xs font-medium sm:block ${active ? 'text-gold' : done ? 'text-gray-300' : 'text-gray-600'}`}>{label}</span>
            {index < STEP_LABELS.length - 1 && <div className={`h-px flex-1 ${done ? 'bg-gold' : 'bg-border'}`} />}
          </div>
        );
      })}
    </div>
  );
}

function Step1() {
  const { bookingType, tripType, setField } = useBookingStore();
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-white">What would you like to do?</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          { type: 'ride' as const, icon: Car, label: 'Book a Ride', description: 'Transport for you and your group' },
          { type: 'courier' as const, icon: Package, label: 'Send a Parcel', description: 'Door-to-door parcel delivery' },
        ].map(({ type, icon: Icon, label, description }) => (
          <button key={type} type="button" onClick={() => setField('bookingType', type)} className={`rounded-2xl border-2 p-6 text-left transition-all ${
            bookingType === type ? 'border-gold bg-gold/10' : 'border-border bg-surface hover:border-gold/40'
          }`}>
            <Icon size={28} className={bookingType === type ? 'text-gold' : 'text-gray-400'} />
            <h3 className="mb-1 mt-3 font-semibold text-white">{label}</h3>
            <p className="text-sm text-gray-400">{description}</p>
            {bookingType === type && <div className="mt-3 flex h-5 w-5 items-center justify-center rounded-full bg-gold"><Check size={12} className="text-black" /></div>}
          </button>
        ))}
      </div>
      {bookingType === 'ride' && (
        <div>
          <h3 className="mb-3 font-semibold text-white">Trip direction</h3>
          <div className="flex gap-3">
            {[{ value: 'one_way' as const, label: 'One Way' }, { value: 'round_trip' as const, label: 'Round Trip' }].map(({ value, label }) => (
              <button key={value} type="button" onClick={() => setField('tripType', value)} className={`flex-1 rounded-xl border py-3 text-sm font-medium transition-all ${
                tripType === value ? 'border-gold bg-gold/10 text-gold' : 'border-border text-gray-400 hover:border-gold/40'
              }`}>{label}</button>
            ))}
          </div>
          {tripType && <p className="mt-2 rounded-lg border border-border bg-surface p-3 text-xs text-gray-400">Pay in full or request a deposit if your pickup date meets the deposit policy. Final availability and pricing are confirmed by the booking quote.</p>}
        </div>
      )}
    </div>
  );
}

function Step2() {
  const { bookingType, groupSize, selectedVehicle, setField } = useBookingStore();
  const [passengerInput, setPassengerInput] = useState(String(groupSize));
  const types = useQuery({ queryKey: ['vehicle-types', 'public'], queryFn: listVehicleTypes });
  const selectedDetails = useQuery({
    queryKey: ['vehicle-type', selectedVehicle],
    queryFn: () => getPublicVehicleType(selectedVehicle!),
    enabled: Boolean(selectedVehicle && bookingType === 'ride'),
  });
  const images = useQuery({
    queryKey: ['vehicle-images', selectedVehicle],
    queryFn: () => getVehicleImages(selectedVehicle!),
    enabled: Boolean(selectedVehicle && bookingType === 'ride'),
  });
  const rates = useQuery({
    queryKey: ['vehicle-rates', selectedVehicle],
    queryFn: () => getPublicRates(selectedVehicle!),
    enabled: Boolean(selectedVehicle && bookingType === 'ride'),
  });
  const eligible = (types.data ?? []).filter((vehicle) => (
    groupSize > 0 && (vehicle.slug === 'car' ? groupSize <= vehicle.seatCapacity : groupSize > 4)
  ));

  if (bookingType === 'courier') {
    return (
      <div className="rounded-2xl border border-gold/20 bg-gold/5 p-6">
        <Package size={26} className="text-gold" />
        <h2 className="mt-3 text-xl font-bold text-white">Courier details are collected separately</h2>
        <p className="mt-2 text-sm leading-6 text-gray-400">Continue to the parcel request form to provide recipient contact details and parcel size. Courier pricing and payment are not live yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-white">Choose your vehicle</h2>
      <div>
        <label htmlFor="passenger-count" className="mb-1.5 block text-sm text-gray-400">How many people?</label>
        <input
          id="passenger-count"
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={3}
          autoComplete="off"
          placeholder="1–500"
          value={passengerInput}
          onChange={(event) => {
            const value = event.target.value.replace(/\D/g, '');
            setPassengerInput(value);
            setField('groupSize', value ? Number(value) : 0);
          }}
          onBlur={() => {
            if (!passengerInput) {
              setPassengerInput('1');
              setField('groupSize', 1);
            }
          }}
          aria-describedby="passenger-count-hint"
          className="w-40 rounded-xl border border-border bg-surface px-4 py-3 text-white placeholder:text-gray-600 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20"
        />
        <span className="ml-3 text-sm text-gray-500">passengers</span>
        <p id="passenger-count-hint" className="mt-2 max-w-lg text-xs leading-5 text-gray-500">Requests are accepted for groups of 1–500. For larger groups choose a bus; minimum fleet size is estimated from live vehicle capacity.</p>
        {groupSize > MAX_PASSENGERS && <p role="alert" className="mt-2 text-sm text-red-400">The current request limit is {MAX_PASSENGERS} passengers.</p>}
      </div>

      {types.isPending ? (
        <div className="grid gap-4 sm:grid-cols-2">{[1, 2].map((item) => <div key={item} className="h-52 animate-pulse rounded-2xl bg-surface" />)}</div>
      ) : types.isError ? (
        <div className="rounded-xl border border-red-400/20 p-4 text-sm text-red-200">
          Vehicle choices could not be loaded: {extractApiError(types.error)}
          <button type="button" onClick={() => void types.refetch()} className="ml-3 text-gold underline">Retry</button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {eligible.map((vehicle) => (
            <button key={vehicle.id} type="button" onClick={() => setField('selectedVehicle', vehicle.slug)} className={`rounded-2xl border-2 p-5 text-left transition-all ${
              selectedVehicle === vehicle.slug ? 'border-gold bg-gold/10' : 'border-border bg-surface hover:border-gold/40'
            }`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gold/10 text-gold"><Car size={20} /></div>
                  <h3 className="font-semibold text-white">{vehicle.name}</h3>
                </div>
                {selectedVehicle === vehicle.slug && <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gold"><Check size={12} className="text-black" /></span>}
              </div>
              <p className="mb-3 mt-2 text-sm text-gray-400">{vehicle.description}</p>
              <div className="flex items-center gap-2 text-sm text-gray-400"><Users size={14} className="text-gold" />{vehicle.seatCapacity} seats per vehicle</div>
              {vehicle.slug !== 'car' && groupSize > 4 && <p className="mt-3 rounded-lg bg-gold/5 px-3 py-2 text-xs font-medium text-gold">Minimum request: {Math.ceil(groupSize / vehicle.seatCapacity)} {vehicle.name}{Math.ceil(groupSize / vehicle.seatCapacity) === 1 ? '' : 's'}</p>}
              {vehicle.maxQuantity !== null && <p className="mt-2 text-xs text-gray-500">Fleet size: {vehicle.maxQuantity} per day</p>}
            </button>
          ))}
          {!eligible.length && <p className="rounded-xl border border-border p-4 text-sm text-gray-400 sm:col-span-2">No active vehicle matches this passenger count.</p>}
        </div>
      )}

      {selectedVehicle && selectedDetails.data && (
        <div className="grid gap-4 rounded-2xl border border-border bg-surface p-4 sm:grid-cols-[180px_1fr]">
          {images.data?.exterior[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={images.data.exterior[0].secure_url} alt={images.data.exterior[0].alt_text} className="h-32 w-full rounded-xl object-cover sm:h-full" />
          ) : <div className="flex min-h-32 items-center justify-center rounded-xl bg-surface-raised text-gold"><Car size={28} /></div>}
          <div>
            <h3 className="font-semibold text-white">{selectedDetails.data.name} details</h3>
            <p className="mt-1 text-sm leading-5 text-gray-400">{selectedDetails.data.description}</p>
            {rates.data ? (
              <p className="mt-3 text-xs text-gray-500">Daily rates from {formatCurrency(Math.min(rates.data.baseRatePerDayWithinRegionKobo, rates.data.baseRatePerDayOutstationKobo) / 100)} per vehicle, before distance and other charges.</p>
            ) : rates.isError ? <p className="mt-3 text-xs text-gray-500">Live rate card is unavailable; request a quote after saving your route.</p> : null}
          </div>
        </div>
      )}
    </div>
  );
}

function Step3() {
  const {
    bookingType,
    tripType,
    pickupLocation,
    dropoffLocation,
    originState,
    destinationState,
    pickupDate,
    dropoffDate,
    setField,
  } = useBookingStore();
  const states = useQuery({ queryKey: ['nigerian-states'], queryFn: listStates });

  if (bookingType === 'courier') {
    return <div className="rounded-2xl border border-border bg-surface p-6 text-sm leading-6 text-gray-400">Use the parcel form to add pickup and delivery addresses, recipient contact details, parcel size and instructions.</div>;
  }

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold text-white">Set your route & schedule</h2>
      {states.isError && <p role="alert" className="text-sm text-red-200">State options couldn&apos;t be loaded: {extractApiError(states.error)}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm text-gray-400">Pickup state
          <select value={originState} onChange={(event) => setField('originState', event.target.value)} className="mt-1.5 block w-full rounded-xl border border-border bg-surface px-4 py-3 text-white">
            <option value="">Select pickup state</option>{states.data?.filter((item) => item.canBeOrigin).map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
          </select>
        </label>
        <label className="text-sm text-gray-400">Destination state
          <select value={destinationState} onChange={(event) => setField('destinationState', event.target.value)} className="mt-1.5 block w-full rounded-xl border border-border bg-surface px-4 py-3 text-white">
            <option value="">Select destination state</option>{states.data?.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
          </select>
        </label>
      </div>
      {[
        { key: 'pickupLocation' as const, label: 'Pickup address', placeholder: 'Enter the full pickup address', value: pickupLocation },
        { key: 'dropoffLocation' as const, label: 'Destination address', placeholder: 'Enter the full destination address', value: dropoffLocation },
      ].map(({ key, label, placeholder, value }) => (
        <label key={key} className="block text-sm text-gray-400">
          <MapPin size={12} className="mr-1 inline text-gold" />{label}
          <input type="text" minLength={3} maxLength={300} placeholder={placeholder} value={value} onChange={(event) => setField(key, event.target.value)} className="mt-1.5 block w-full rounded-xl border border-border bg-surface px-4 py-3 text-white placeholder:text-gray-600 focus:border-gold focus:outline-none" />
        </label>
      ))}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm text-gray-400"><Calendar size={12} className="mr-1 inline text-gold" />Pickup date and time
          <input type="datetime-local" value={pickupDate ?? ''} onChange={(event) => setField('pickupDate', event.target.value)} className="mt-1.5 block w-full rounded-xl border border-border bg-surface px-4 py-3 text-white focus:border-gold focus:outline-none" />
        </label>
        {tripType === 'round_trip' && (
          <label className="text-sm text-gray-400"><Calendar size={12} className="mr-1 inline text-gold" />Return date and time
            <input type="datetime-local" min={pickupDate ?? undefined} value={dropoffDate ?? ''} onChange={(event) => setField('dropoffDate', event.target.value)} className="mt-1.5 block w-full rounded-xl border border-border bg-surface px-4 py-3 text-white focus:border-gold focus:outline-none" />
          </label>
        )}
      </div>
    </div>
  );
}

function Step4() {
  const {
    bookingType,
    tripType,
    selectedVehicle,
    groupSize,
    originState,
    destinationState,
    pickupLocation,
    dropoffLocation,
    pickupDate,
    dropoffDate,
  } = useBookingStore();
  const types = useQuery({ queryKey: ['vehicle-types', 'public'], queryFn: listVehicleTypes });
  const vehicle = types.data?.find((item) => item.slug === selectedVehicle);
  const quantity = vehicle && groupSize > 0 ? Math.ceil(groupSize / vehicle.seatCapacity) : 1;
  const from = pickupDate?.slice(0, 10) ?? '';
  const to = tripType === 'round_trip' && dropoffDate ? dropoffDate.slice(0, 10) : from;
  const estimate = useQuery({
    queryKey: ['price-estimate', selectedVehicle, quantity, tripType, originState, destinationState, pickupDate, dropoffDate],
    queryFn: () => estimatePrice({
      vehicleTypeId: vehicle!.id,
      quantity,
      tripType: tripType!,
      originState,
      destinationState,
      pickupDate: new Date(pickupDate!).toISOString(),
      ...(tripType === 'round_trip' && dropoffDate ? { returnDate: new Date(dropoffDate).toISOString() } : {}),
    }),
    enabled: Boolean(bookingType === 'ride' && vehicle && tripType && originState && destinationState && pickupDate && (tripType !== 'round_trip' || dropoffDate)),
    retry: false,
  });
  const availability = useQuery({
    queryKey: ['vehicle-availability', selectedVehicle, from, to, quantity],
    queryFn: () => getVehicleAvailability(vehicle!.slug, from, to, quantity),
    enabled: Boolean(bookingType === 'ride' && vehicle && from && to),
    retry: false,
  });
  const states = useQuery({ queryKey: ['nigerian-states'], queryFn: listStates });
  const stateName = (slug: string) => states.data?.find((item) => item.slug === slug)?.name ?? slug;

  if (bookingType === 'courier') {
    return <div className="space-y-4"><h2 className="text-xl font-bold text-white">Continue to parcel request</h2><p className="rounded-xl border border-gold/20 bg-gold/5 p-4 text-sm leading-6 text-gray-300">The courier form collects recipient details and parcel size. Courier pricing and payment are not available yet.</p></div>;
  }

  const estimateData: PriceEstimate | undefined = estimate.data;
  const rows = [
    { label: 'Trip', value: tripType === 'one_way' ? 'One way' : 'Round trip' },
    { label: 'Vehicle', value: vehicle?.name ?? '—' },
    ...(vehicle ? [{ label: 'Estimated fleet', value: `${quantity} ${vehicle.name}${quantity === 1 ? '' : 's'} (minimum)` }] : []),
    { label: 'Pickup', value: `${stateName(originState)} · ${pickupLocation || '—'}` },
    { label: 'Destination', value: `${stateName(destinationState)} · ${dropoffLocation || '—'}` },
    { label: 'Pickup date', value: pickupDate ? new Date(pickupDate).toLocaleString('en-NG') : '—' },
    ...(tripType === 'round_trip' ? [{ label: 'Return', value: dropoffDate ? new Date(dropoffDate).toLocaleString('en-NG') : '—' }] : []),
    { label: 'Passengers', value: `${groupSize} passenger${groupSize === 1 ? '' : 's'}` },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-white">Review your booking</h2>
      <div className="divide-y divide-border rounded-2xl border border-border bg-surface">
        {rows.map(({ label, value }) => <div key={label} className="flex justify-between gap-4 px-5 py-3.5"><span className="text-sm text-gray-400">{label}</span><span className="text-right text-sm font-medium text-white">{value}</span></div>)}
      </div>

      <section className="rounded-2xl border border-border bg-surface p-5">
        <div className="flex items-center justify-between gap-3">
          <div><h3 className="font-semibold text-white">Availability</h3><p className="mt-1 text-xs text-gray-500">Live fleet check for your travel dates</p></div>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
            availability.isPending ? 'bg-gray-400/10 text-gray-300' : availability.isError ? 'bg-orange-400/10 text-orange-200' : availability.data?.available ? 'bg-emerald-400/10 text-emerald-300' : 'bg-red-400/10 text-red-300'
          }`}>
            {availability.isPending ? 'Checking…' : availability.isError ? 'Needs confirmation' : availability.data?.available ? 'Available' : 'Limited'}
          </span>
        </div>
        {availability.isError && <p className="mt-3 text-xs text-gray-400">{extractApiError(availability.error)}. Operations can confirm the requested fleet.</p>}
        {!availability.isError && availability.data && (
          <p className="mt-3 text-sm text-gray-300">{availability.data.remaining === null ? 'Unlimited fleet for this vehicle type.' : `${availability.data.remaining} vehicle(s) remain on the selected date range.`} Availability is not reserved until checkout.</p>
        )}
      </section>

      <section className="rounded-2xl border border-border bg-surface p-5">
        <div className="flex items-center justify-between gap-3">
          <div><h3 className="font-semibold text-white">Estimated price</h3><p className="mt-1 text-xs text-gray-500">Public estimate; not a locked quote</p></div>
          {estimate.isPending && estimate.fetchStatus === 'fetching' && <span className="text-xs text-gray-500">Calculating…</span>}
        </div>
        {estimate.isError ? (
          <p className="mt-3 text-sm text-gray-400">An estimate isn&apos;t available for this route yet: {extractApiError(estimate.error)}. You can still save the request for operations review.</p>
        ) : estimateData ? (
          <>
            <ul className="mt-3 divide-y divide-border">{estimateData.lineItems.map((item, index) => <li key={`${item.code}-${index}`} className="flex justify-between gap-3 py-2.5 text-sm"><span className="text-gray-400">{item.label}</span><span className="font-medium text-white">{formatCurrency(item.amountKobo / 100)}</span></li>)}</ul>
            <div className="mt-3 flex justify-between border-t border-border pt-3 font-bold text-white"><span>Estimated total</span><span>{formatCurrency(estimateData.totalKobo / 100)}</span></div>
          </>
        ) : <p className="mt-3 text-sm text-gray-500">Add a vehicle, route and dates to calculate an estimate.</p>}
      </section>

      <p className="rounded-xl border border-gold/30 bg-gold/10 p-4 text-sm text-gold">Saving creates a draft request only. No vehicle is reserved and this estimate is not a final quote.</p>
    </div>
  );
}

export default function NewBookingPage() {
  const router = useRouter();
  const client = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    step,
    nextStep,
    prevStep,
    bookingType,
    tripType,
    selectedVehicle,
    pickupLocation,
    dropoffLocation,
    originState,
    destinationState,
    pickupDate,
    dropoffDate,
    groupSize,
  } = useBookingStore();
  const types = useQuery({ queryKey: ['vehicle-types', 'public'], queryFn: listVehicleTypes });

  function canProceed() {
    if (step === 1) return Boolean(bookingType && (bookingType === 'courier' || tripType));
    if (step === 2) {
      if (bookingType === 'courier') return true;
      if (groupSize < 1 || groupSize > MAX_PASSENGERS) return false;
      const vehicle = types.data?.find((item) => item.slug === selectedVehicle);
      if (!vehicle) return false;
      return vehicle.slug === 'car' ? groupSize <= vehicle.seatCapacity : groupSize > 4;
    }
    if (step === 3) {
      if (bookingType === 'courier') return true;
      return Boolean(
        originState &&
        destinationState &&
        pickupLocation.trim() &&
        dropoffLocation.trim() &&
        pickupDate &&
        (tripType !== 'round_trip' || dropoffDate),
      );
    }
    return true;
  }

  async function submit() {
    if (bookingType === 'courier') {
      router.push(ROUTES.COURIER);
      return;
    }
    const vehicle = types.data?.find((item) => item.slug === selectedVehicle);
    if (!vehicle || !tripType || !pickupDate || !originState || !destinationState) return;
    try {
      setIsSubmitting(true);
      const quantity = Math.ceil(groupSize / vehicle.seatCapacity);
      const booking = await createBooking({
        type: 'ride',
        tripType,
        vehicleTypeId: vehicle.id,
        quantity,
        originState,
        destinationState,
        pickupLocation: pickupLocation.trim(),
        dropoffLocation: dropoffLocation.trim(),
        pickupDate: new Date(pickupDate).toISOString(),
        ...(tripType === 'round_trip' && dropoffDate ? { returnDate: new Date(dropoffDate).toISOString() } : {}),
        groupSize,
        passengerCountConfirmed: true,
      });
      toast.success('Trip request saved as a draft');
      void client.invalidateQueries({ queryKey: ['bookings'] });
      router.push(`/bookings/${booking.id}`);
    } catch (error) {
      toast.error(extractApiError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  const content = [<Step1 key="trip" />, <Step2 key="vehicle" />, <Step3 key="route" />, <Step4 key="review" />];

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-black text-white">New Booking</h1>
      <div className="rounded-2xl border border-border bg-surface p-6 lg:p-8">
        <Steps current={step} />
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
            {content[step - 1]}
          </motion.div>
        </AnimatePresence>
        <div className="mt-8 flex gap-3 border-t border-border pt-6">
          {step > 1 && <button type="button" onClick={prevStep} className="flex items-center gap-2 rounded-xl border border-border px-5 py-2.5 text-sm font-medium text-gray-300 hover:border-gray-500 hover:text-white"><ChevronLeft size={16} /> Back</button>}
          <button type="button" onClick={step === 4 ? submit : nextStep} disabled={!canProceed() || isSubmitting} className="ml-auto flex items-center gap-2 rounded-xl bg-gold px-6 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-yellow-400 disabled:cursor-not-allowed disabled:opacity-40">
            {isSubmitting ? 'Saving request…' : step === 4 ? (bookingType === 'courier' ? 'Open courier form' : 'Save trip request') : 'Continue'} <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
