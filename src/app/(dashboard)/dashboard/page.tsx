'use client';

import Link from 'next/link';
import { Car, Package, Calendar, CheckCircle, TrendingUp, ChevronRight } from 'lucide-react';
import { useAuthStore } from '@/store/auth';
import { timeGreeting, formatCurrency } from '@/lib/utils';
import { ROUTES } from '@/lib/constants';

const STAT_CARDS = [
  { label: 'Total Bookings',   value: '—', icon: Calendar,     color: 'text-gold' },
  { label: 'Active Trips',     value: '—', icon: Car,          color: 'text-blue-400' },
  { label: 'Completed',        value: '—', icon: CheckCircle,  color: 'text-green-400' },
  { label: 'Total Spent',      value: '—', icon: TrendingUp,   color: 'text-purple-400' },
];

export default function DashboardPage() {
  const { user } = useAuthStore();
  const firstName = user?.fullName.split(' ')[0] ?? 'there';

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-gray-400 text-sm">{timeGreeting()}</p>
          <h1 className="text-2xl font-black text-white">Welcome back, {firstName} 👋</h1>
        </div>
        <div className="flex gap-3">
          <Link href={ROUTES.NEW_BOOKING}
            className="flex items-center gap-2 bg-gold text-black px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-yellow-400 transition-colors">
            <Car size={16} /> Book a Ride
          </Link>
          <Link href={ROUTES.COURIER}
            className="flex items-center gap-2 border border-gold/50 text-gold px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-gold/10 transition-colors">
            <Package size={16} /> Send Parcel
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STAT_CARDS.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-surface border border-border rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-gray-400 text-sm">{label}</span>
              <Icon size={18} className={color} />
            </div>
            <div className="text-2xl font-black text-white">{value}</div>
          </div>
        ))}
      </div>

      {/* Recent Bookings */}
      <div className="bg-surface border border-border rounded-2xl">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-white font-semibold">Recent Bookings</h2>
          <Link href={ROUTES.BOOKINGS} className="text-gold text-sm hover:underline flex items-center gap-1">
            View all <ChevronRight size={14} />
          </Link>
        </div>

        {/* Empty state */}
        <div className="p-16 text-center">
          <Car size={48} className="text-gray-700 mx-auto mb-4" />
          <p className="text-gray-400 font-medium mb-2">No bookings yet</p>
          <p className="text-gray-600 text-sm mb-6">Start your first trip with White Wheels</p>
          <Link href={ROUTES.NEW_BOOKING}
            className="inline-flex items-center gap-2 bg-gold text-black px-6 py-2.5 rounded-xl font-semibold text-sm hover:bg-yellow-400 transition-colors">
            Book a Ride <ChevronRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
