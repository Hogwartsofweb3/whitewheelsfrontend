'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowUpRight,
  Banknote,
  CalendarClock,
  CarFront,
  ChartNoAxesCombined,
  ClipboardList,
  RefreshCw,
  Route,
  UsersRound,
} from 'lucide-react';
import { extractApiError } from '@/lib/api/client';
import { getMetricsSummary, getMetricsTrends, getOperationsSnapshot } from '@/lib/api/operations';
import { formatCurrency } from '@/lib/utils';

function formatDate(value: string | null) {
  if (!value) return 'Date to be confirmed';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date to be confirmed';
  return new Intl.DateTimeFormat('en-NG', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Africa/Lagos',
  }).format(date);
}

function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string;
  value: string;
  detail: string;
  icon: typeof Banknote;
}) {
  return (
    <article className="rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-gray-400">{label}</p>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/10 text-gold">
          <Icon size={18} />
        </span>
      </div>
      <p className="mt-4 text-2xl font-black text-white">{value}</p>
      <p className="mt-1 text-xs text-gray-500">{detail}</p>
    </article>
  );
}

export default function AdminOverviewPage() {
  const metrics = useQuery({ queryKey: ['admin-metrics', 'summary'], queryFn: () => getMetricsSummary() });
  const trends = useQuery({ queryKey: ['admin-metrics', 'trends'], queryFn: () => getMetricsTrends() });
  const operations = useQuery({ queryKey: ['admin-metrics', 'operations'], queryFn: getOperationsSnapshot });
  const summary = metrics.data;
  const snapshot = operations.data;
  const trendRows = trends.data ?? [];
  const trendMax = Math.max(1, ...trendRows.map((item) => item.collectedKobo));

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <section className="relative isolate overflow-hidden rounded-3xl border border-border bg-surface">
        <div className="pointer-events-none absolute -right-20 -top-32 -z-10 h-80 w-80 rounded-full bg-gold/10 blur-3xl" />
        <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-end sm:justify-between sm:p-8 lg:p-10">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gold">Operations workspace</p>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">Operations overview</h1>
            <p className="mt-3 text-sm text-gray-400">
              Live performance, upcoming trips and balances requiring attention.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/bookings" className="inline-flex items-center gap-2 rounded-xl bg-gold px-4 py-3 text-sm font-bold text-black hover:bg-yellow-400">
              <ClipboardList size={16} /> Requests <ArrowUpRight size={15} />
            </Link>
            <Link href="/admin/fleet" className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-3 text-sm font-semibold text-white hover:border-gold/40">
              <CarFront size={16} /> Fleet
            </Link>
          </div>
        </div>
      </section>

      {metrics.isError && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm">
          <span className="text-red-200">Metrics unavailable: {extractApiError(metrics.error)}</span>
          <button type="button" onClick={() => void metrics.refetch()} className="inline-flex items-center gap-2 text-white hover:text-gold">
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      )}
      {operations.isError && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm">
          <span className="text-red-200">Operational queue unavailable: {extractApiError(operations.error)}</span>
          <button type="button" onClick={() => void operations.refetch()} className="inline-flex items-center gap-2 text-white hover:text-gold">
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      )}

      <section aria-label="Business metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Net revenue · 30 days"
          value={summary ? formatCurrency(summary.revenue.netRevenueKobo / 100) : metrics.isPending ? '—' : 'Unavailable'}
          detail={summary ? `${formatCurrency(summary.revenue.collectedKobo / 100)} collected · ${formatCurrency(summary.revenue.refundedKobo / 100)} refunded` : 'Verified payments less processed refunds'}
          icon={Banknote}
        />
        <MetricCard
          label="Requests created"
          value={summary ? String(summary.bookings.created) : metrics.isPending ? '—' : 'Unavailable'}
          detail={summary ? `${summary.bookings.conversionRatePercent}% conversion · ${summary.bookings.cancellationRatePercent}% cancelled` : 'Rolling 30-day window'}
          icon={ClipboardList}
        />
        <MetricCard
          label="Outstanding balances"
          value={summary ? formatCurrency(summary.revenue.outstandingBalanceKobo / 100) : metrics.isPending ? '—' : 'Unavailable'}
          detail={summary ? `${summary.revenue.partPaidBookings} part-paid bookings` : 'Current balance due'}
          icon={UsersRound}
        />
        <MetricCard
          label="Upcoming trips"
          value={snapshot ? String(snapshot.upcomingNext7Days.count) : operations.isPending ? '—' : 'Unavailable'}
          detail="Confirmed or part-paid in the next 7 days"
          icon={CalendarClock}
        />
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <article className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-bold text-white">Collections trend</h2>
              <p className="mt-1 text-xs text-gray-500">Successful payments · last 30 days · NGN</p>
            </div>
            <ChartNoAxesCombined size={18} className="text-gold" />
          </div>
          {metrics.isPending ? (
            <div className="mt-6 h-40 animate-pulse rounded-xl bg-surface-raised" />
          ) : trendRows.length ? (
            <div className="mt-6 flex h-40 items-end gap-1.5 overflow-hidden border-b border-border pb-1">
              {trendRows.map((item) => (
                <div
                  key={item.period}
                  title={`${item.period}: ${formatCurrency(item.collectedKobo / 100)}`}
                  className="min-w-1 flex-1 rounded-t bg-gradient-to-t from-gold/30 to-gold"
                  style={{ height: `${Math.max(3, (item.collectedKobo / trendMax) * 100)}%` }}
                />
              ))}
            </div>
          ) : (
            <p className="mt-6 rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-gray-500">
              {metrics.isError ? 'Trend data could not be loaded.' : 'No successful payments in this period yet.'}
            </p>
          )}
          {trendRows.length > 0 && (
            <div className="mt-4 flex justify-between text-xs text-gray-500">
              <span>{trendRows[0]?.period ?? 'No data'}</span>
              <span>{trendRows.at(-1)?.period ?? ''}</span>
            </div>
          )}
        </article>

        <article className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-bold text-white">Balances due soon</h2>
              <p className="mt-1 text-xs text-gray-500">Part payments due within 72 hours</p>
            </div>
            <Link href="/admin/bookings" aria-label="View all bookings" className="text-gray-500 hover:text-gold">
              <ArrowUpRight size={17} />
            </Link>
          </div>
          {operations.isPending ? (
            <div className="mt-5 h-40 animate-pulse rounded-xl bg-surface-raised" />
          ) : snapshot?.balancesDueSoon.length ? (
            <ul className="mt-4 divide-y divide-border">
              {snapshot.balancesDueSoon.slice(0, 5).map((booking) => (
                <li key={booking.id} className="py-3">
                  <Link href={`/admin/bookings/${booking.id}`} className="flex items-center justify-between gap-3">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-white">{booking.reference} · {booking.customer}</span>
                      <span className="mt-1 block text-xs text-gray-500">Due {formatDate(booking.balanceDueAt)}</span>
                    </span>
                    <span className="shrink-0 text-sm font-bold text-gold">{formatCurrency(booking.balanceDue / 100)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-gray-500">
              {operations.isError ? 'Balance data could not be loaded.' : 'No balances due within 72 hours.'}
            </p>
          )}
        </article>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <article className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-white">Next 7 days</h2>
              <p className="mt-1 text-xs text-gray-500">Upcoming reservations and operating requirements</p>
            </div>
            <CalendarClock size={18} className="text-gold" />
          </div>
          {operations.isPending ? (
            <div className="mt-5 h-40 animate-pulse rounded-xl bg-surface-raised" />
          ) : snapshot?.upcomingNext7Days.items.length ? (
            <ul className="mt-4 divide-y divide-border">
              {snapshot.upcomingNext7Days.items.slice(0, 6).map((booking) => (
                <li key={booking.id} className="py-3">
                  <Link href={`/admin/bookings/${booking.id}`} className="flex items-center justify-between gap-3">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-white">{booking.reference} · {booking.route}</span>
                      <span className="mt-1 block truncate text-xs text-gray-500">{booking.customer} · {booking.vehicleType ?? 'Vehicle pending'} · {formatDate(booking.pickupDate)}</span>
                    </span>
                    <span className="shrink-0 rounded-full bg-blue-400/10 px-2 py-1 text-[10px] capitalize text-blue-200">{booking.status.replaceAll('_', ' ')}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-gray-500">
              {operations.isError ? 'Upcoming trips could not be loaded.' : 'No confirmed trips in the next week.'}
            </p>
          )}
        </article>

        <article className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-white">Most requested routes</h2>
              <p className="mt-1 text-xs text-gray-500">Requests reaching checkout in the last 30 days</p>
            </div>
            <Route size={18} className="text-gold" />
          </div>
          {summary?.breakdowns.topRoutes.length ? (
            <ul className="mt-4 divide-y divide-border">
              {summary.breakdowns.topRoutes.slice(0, 6).map((route, index) => (
                <li key={`${route.origin}-${route.destination}-${index}`} className="flex items-center justify-between gap-3 py-3">
                  <span className="truncate text-sm text-white">{route.origin || 'Unknown'} → {route.destination || 'Unknown'}</span>
                  <span className="shrink-0 text-xs text-gray-400">{route.bookings} bookings</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-gray-500">
              {metrics.isError ? 'Route data could not be loaded.' : 'No completed checkout routes yet.'}
            </p>
          )}
        </article>
      </section>
    </div>
  );
}
