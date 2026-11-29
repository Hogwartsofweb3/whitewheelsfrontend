'use client';

import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Car, Package, ChevronRight, ChevronLeft, Users, MapPin, Calendar, Check } from 'lucide-react';
import { useBookingStore } from '@/store/booking';
import { FLEET } from '@/types/booking';
import { ROUTES } from '@/lib/constants';

/* ─── Step Indicator ─── */
function Steps({ current }: { current: number }) {
  const labels = ['Trip Type', 'Vehicle', 'Route & Date', 'Review'];
  return (
    <div className="flex items-center gap-2 mb-10">
      {labels.map((label, i) => {
        const n = i + 1;
        const done = n < current;
        const active = n === current;
        return (
          <div key={n} className="flex items-center gap-2 flex-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 transition-all
              ${done ? 'bg-gold text-black' : active ? 'bg-gold/20 text-gold border-2 border-gold' : 'bg-surface border border-border text-gray-500'}`}>
              {done ? <Check size={14} /> : n}
            </div>
            <span className={`text-xs font-medium hidden sm:block ${active ? 'text-gold' : done ? 'text-gray-300' : 'text-gray-600'}`}>{label}</span>
            {i < labels.length - 1 && <div className={`flex-1 h-px ${done ? 'bg-gold' : 'bg-border'}`} />}
          </div>
        );
      })}
    </div>
  );
}

/* ─── Step 1: Trip Type ─── */
function Step1() {
  const { bookingType, tripType, setField } = useBookingStore();
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-white">What would you like to do?</h2>
      <div className="grid sm:grid-cols-2 gap-4">
        {[
          { type: 'ride', icon: Car, label: 'Book a Ride', desc: 'Transport for you and your group' },
          { type: 'courier', icon: Package, label: 'Send a Parcel', desc: 'Door-to-door parcel delivery' },
        ].map(({ type, icon: Icon, label, desc }) => (
          <button key={type} onClick={() => setField('bookingType', type as 'ride' | 'courier')}
            className={`p-6 rounded-2xl border-2 text-left transition-all
              ${bookingType === type ? 'border-gold bg-gold/10' : 'border-border bg-surface hover:border-gold/40'}`}>
            <Icon size={28} className={bookingType === type ? 'text-gold' : 'text-gray-400'} />
            <h3 className="text-white font-semibold mt-3 mb-1">{label}</h3>
            <p className="text-gray-400 text-sm">{desc}</p>
            {bookingType === type && <div className="mt-3 w-5 h-5 rounded-full bg-gold flex items-center justify-center"><Check size={12} className="text-black" /></div>}
          </button>
        ))}
      </div>

      {bookingType === 'ride' && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h3 className="text-white font-semibold mb-3">Trip direction</h3>
          <div className="flex gap-3">
            {[{ v: 'one_way', l: 'One Way' }, { v: 'round_trip', l: 'Round Trip' }].map(({ v, l }) => (
              <button key={v} onClick={() => setField('tripType', v as 'one_way' | 'round_trip')}
                className={`flex-1 py-3 rounded-xl border font-medium text-sm transition-all
                  ${tripType === v ? 'border-gold bg-gold/10 text-gold' : 'border-border text-gray-400 hover:border-gold/40'}`}>
                {l}
              </button>
            ))}
          </div>
          {tripType && (
            <p className="text-xs text-gray-400 mt-2 bg-surface border border-border rounded-lg p-3">
              💡 Pay in full, or pay a 50% deposit now and the balance 48 hours before pickup. Deposits are available when pickup is more than 48 hours away.
            </p>
          )}
        </motion.div>
      )}
    </div>
  );
}

/* ─── Step 2: Vehicle ─── */
function Step2() {
  const { bookingType, groupSize, selectedVehicle, setField } = useBookingStore();
  const eligibleFleet = bookingType === 'courier'
    ? FLEET.filter(v => v.type === 'bike')
    : FLEET.filter(v => v.type !== 'bike' && v.maxCapacity >= groupSize);

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-white">Choose your vehicle</h2>

      {bookingType === 'ride' && (
        <div>
          <label className="block text-sm text-gray-400 mb-1.5">How many people?</label>
          <input type="number" min={1} max={30} value={groupSize}
            onChange={(e) => setField('groupSize', Math.max(1, parseInt(e.target.value) || 1))}
            className="w-32 bg-surface border border-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold" />
          <span className="text-gray-500 text-sm ml-3">passengers</span>
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        {eligibleFleet.map((v) => (
          <button key={v.type} onClick={() => setField('selectedVehicle', v.type)}
            className={`p-5 rounded-2xl border-2 text-left transition-all
              ${selectedVehicle === v.type ? 'border-gold bg-gold/10' : 'border-border bg-surface hover:border-gold/40'}`}>
            <div className="text-4xl mb-3">{v.icon}</div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-white font-semibold">{v.name}</h3>
              {selectedVehicle === v.type && <div className="w-5 h-5 rounded-full bg-gold flex items-center justify-center"><Check size={12} className="text-black" /></div>}
            </div>
            <p className="text-gray-400 text-sm mb-3">{v.description}</p>
            <div className="flex items-center gap-2 text-gold text-sm">
              <Users size={14} /> Up to {v.maxCapacity} {v.type === 'bike' ? 'parcel' : 'passengers'}
            </div>
          </button>
        ))}
      </div>

      {bookingType === 'ride' && eligibleFleet.length === 0 && (
        <div className="bg-red-400/10 border border-red-400/30 rounded-xl p-4 text-red-400 text-sm">
          No vehicles available for {groupSize} passengers. Max group size is 30.
        </div>
      )}
    </div>
  );
}

/* ─── Step 3: Route ─── */
function Step3() {
  const { bookingType, tripType, pickupLocation, dropoffLocation, pickupDate, dropoffDate, parcelDescription, setField } = useBookingStore();
  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold text-white">Set your route & schedule</h2>

      {[
        { key: 'pickupLocation', label: 'Pickup location', placeholder: 'Enter pickup address' },
        { key: 'dropoffLocation', label: 'Drop-off location', placeholder: 'Enter destination address' },
      ].map(({ key, label, placeholder }) => (
        <div key={key}>
          <label className="block text-sm text-gray-400 mb-1.5">
            <MapPin size={12} className="inline mr-1 text-gold" />{label}
          </label>
          <input type="text" placeholder={placeholder}
            value={key === 'pickupLocation' ? pickupLocation : dropoffLocation}
            onChange={(e) => setField(key as 'pickupLocation' | 'dropoffLocation', e.target.value)}
            className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-gold" />
        </div>
      ))}

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-gray-400 mb-1.5"><Calendar size={12} className="inline mr-1 text-gold" />Pickup date</label>
          <input type="date" value={pickupDate ?? ''} onChange={(e) => setField('pickupDate', e.target.value)}
            className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold" />
        </div>
        {tripType === 'round_trip' && (
          <div>
            <label className="block text-sm text-gray-400 mb-1.5"><Calendar size={12} className="inline mr-1 text-gold" />Return date</label>
            <input type="date" value={dropoffDate ?? ''} onChange={(e) => setField('dropoffDate', e.target.value)}
              className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold" />
          </div>
        )}
      </div>

      {bookingType === 'courier' && (
        <div>
          <label className="block text-sm text-gray-400 mb-1.5">Parcel description</label>
          <textarea rows={3} placeholder="Describe your parcel (contents, size, fragility...)"
            value={parcelDescription} onChange={(e) => setField('parcelDescription', e.target.value)}
            className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-gold resize-none" />
        </div>
      )}
    </div>
  );
}

/* ─── Step 4: Review ─── */
function Step4() {
  const s = useBookingStore();
  const vehicle = FLEET.find(v => v.type === s.selectedVehicle);
  const rows = [
    { l: 'Type',      v: s.bookingType === 'ride' ? 'Group Ride' : 'Courier' },
    { l: 'Trip',      v: s.tripType === 'one_way' ? 'One Way' : 'Round Trip' },
    { l: 'Vehicle',   v: vehicle ? `${vehicle.icon} ${vehicle.name}` : '—' },
    { l: 'Pickup',    v: s.pickupLocation || '—' },
    { l: 'Drop-off',  v: s.dropoffLocation || '—' },
    { l: 'Date',      v: s.pickupDate ?? '—' },
    ...(s.tripType === 'round_trip' ? [{ l: 'Return', v: s.dropoffDate ?? '—' }] : []),
    { l: 'Group',     v: `${s.groupSize} passenger${s.groupSize > 1 ? 's' : ''}` },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-white">Review your booking</h2>
      <div className="bg-surface border border-border rounded-2xl divide-y divide-border">
        {rows.map(({ l, v }) => (
          <div key={l} className="flex justify-between px-5 py-3.5">
            <span className="text-gray-400 text-sm">{l}</span>
            <span className="text-white text-sm font-medium">{v}</span>
          </div>
        ))}
      </div>

      <div className="bg-gold/10 border border-gold/30 rounded-xl p-4 text-sm text-gold">
        {s.bookingType === 'courier'
          ? '📦 Courier is in early access: requests are saved now, and pricing and payment are coming soon.'
          : "💳 Pay in full, or pay a 50% deposit now and the balance 48 hours before pickup. If the balance isn't paid by then, the booking is cancelled and the deposit refunded under our cancellation policy."}
      </div>
    </div>
  );
}

/* ─── Main Page ─── */
export default function NewBookingPage() {
  const router = useRouter();
  const { step, nextStep, prevStep, bookingType, tripType, selectedVehicle, pickupLocation, dropoffLocation, pickupDate } = useBookingStore();

  function canProceed() {
    if (step === 1) return bookingType && (bookingType === 'courier' || tripType);
    if (step === 2) return !!selectedVehicle;
    if (step === 3) return pickupLocation && dropoffLocation && pickupDate;
    return true;
  }

  async function handleSubmit() {
    // TODO: wire to bookings API when backend endpoint is ready
    router.push(ROUTES.BOOKINGS);
  }

  const STEPS = [<Step1 key={1} />, <Step2 key={2} />, <Step3 key={3} />, <Step4 key={4} />];

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-black text-white mb-6">New Booking</h1>
      <div className="bg-surface border border-border rounded-2xl p-6 lg:p-8">
        <Steps current={step} />
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
            {STEPS[step - 1]}
          </motion.div>
        </AnimatePresence>

        <div className="flex gap-3 mt-8 pt-6 border-t border-border">
          {step > 1 && (
            <button onClick={prevStep}
              className="flex items-center gap-2 px-5 py-2.5 border border-border rounded-xl text-gray-300 hover:text-white hover:border-gray-500 transition-colors text-sm font-medium">
              <ChevronLeft size={16} /> Back
            </button>
          )}
          <button onClick={step === 4 ? handleSubmit : nextStep} disabled={!canProceed()}
            className="ml-auto flex items-center gap-2 bg-gold text-black px-6 py-2.5 rounded-xl font-semibold text-sm hover:bg-yellow-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
            {step === 4 ? 'Confirm Booking' : 'Continue'} <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
