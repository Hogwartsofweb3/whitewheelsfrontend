'use client';

import Link from 'next/link';
import { Plus, Car, Calendar } from 'lucide-react';
import { ROUTES } from '@/lib/constants';

// Status chip colours for the booking list, ready for when bookings are loaded from the API.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const STATUS_BADGE: Record<string, string> = {
  pending:    'bg-yellow-400/15 text-yellow-400',
  confirmed:  'bg-blue-400/15 text-blue-400',
  in_progress:'bg-gold/15 text-gold',
  completed:  'bg-green-400/15 text-green-400',
  cancelled:  'bg-red-400/15 text-red-400',
};

const FILTERS = ['All', 'Active', 'Completed', 'Cancelled'];

export default function BookingsPage() {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-white">My Bookings</h1>
        <Link href={ROUTES.NEW_BOOKING}
          className="flex items-center gap-2 bg-gold text-black px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-yellow-400 transition-colors">
          <Plus size={16} /> New Booking
        </Link>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 border-b border-border">
        {FILTERS.map((f, i) => (
          <button key={f}
            className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px
              ${i === 0 ? 'border-gold text-gold' : 'border-transparent text-gray-400 hover:text-white'}`}>
            {f}
          </button>
        ))}
      </div>

      {/* Empty state */}
      <div className="bg-surface border border-border rounded-2xl p-16 text-center">
        <Calendar size={48} className="text-gray-700 mx-auto mb-4" />
        <p className="text-gray-400 font-medium mb-2">No bookings in this category</p>
        <p className="text-gray-600 text-sm mb-6">Your bookings will appear here once you make them</p>
        <Link href={ROUTES.NEW_BOOKING}
          className="inline-flex items-center gap-2 bg-gold text-black px-6 py-2.5 rounded-xl font-semibold text-sm hover:bg-yellow-400 transition-colors">
          <Car size={16} /> Book a Ride
        </Link>
      </div>
    </div>
  );
}
