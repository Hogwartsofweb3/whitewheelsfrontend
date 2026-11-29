'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';

export default function AdminOverviewPage() {
  const stats = [
    { label: 'Fleet', value: '3 vehicle types', subtext: 'Car (4 seats) · Hiace (14) · Coaster (28)' },
    { label: 'Registered Users', value: 'Active', subtext: 'Manage access and staff roles' },
    { label: 'Courier', value: 'Early access', subtext: 'Requests saved; pricing and payment coming soon' },
    { label: 'Operating Region', value: 'Southwest NG', subtext: 'Lagos, Oyo, Ogun, Ondo, Osun, Ekiti' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
          Fleet & System Operations
        </h1>
        <p className="mt-1 text-sm text-white/50">
          Executive control center for White Wheels operations and fleet tracking.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s, idx) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="rounded-2xl border border-border bg-surface p-5"
          >
            <p className="text-xs text-white/50">{s.label}</p>
            <p className="mt-2 text-2xl font-bold text-gold">{s.value}</p>
            <p className="mt-1 text-xs text-white/40">{s.subtext}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Link
          href="/admin/users"
          className="group rounded-2xl border border-border bg-surface p-6 transition-all hover:border-gold/50 hover:bg-surface-raised"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white group-hover:text-gold transition-colors">
              User & Staff Management &rarr;
            </h3>
            <span className="rounded-full bg-gold/10 px-3 py-1 text-xs font-medium text-gold">
              Manage Roles
            </span>
          </div>
          <p className="mt-2 text-sm text-white/60">
            View all registered passengers and staff. Promote administrators, designate verified drivers, and manage user suspensions.
          </p>
        </Link>

        <div className="rounded-2xl border border-border bg-surface p-6 opacity-75">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">
              Fleet Allocation & Telematics
            </h3>
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/50">
              Company Fleet
            </span>
          </div>
          <p className="mt-2 text-sm text-white/50">
            Monitor real-time maintenance logs and automated group-to-vehicle capacity allocation for Southwest routes.
          </p>
        </div>
      </div>
    </div>
  );
}
