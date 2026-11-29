'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  MapPin,
  Package,
  Phone,
  UserRound,
  Clock3,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import { listAdminCourierRequests } from '@/lib/api/courier';
import { extractApiError } from '@/lib/api/client';

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';
  return new Intl.DateTimeFormat('en-NG', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Africa/Lagos',
  }).format(date);
}

export default function AdminCourierRequestsPage() {
  const [page, setPage] = useState(1);
  const requests = useQuery({
    queryKey: ['admin-courier-requests', page],
    queryFn: () => listAdminCourierRequests(page, 20),
  });
  const data = requests.data;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <section className="flex flex-col gap-5 rounded-3xl border border-border bg-surface p-6 sm:flex-row sm:items-end sm:justify-between sm:p-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gold">Operations desk</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">Courier requests</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-400">
            Review customer and recipient contacts, parcel details, pickup and delivery addresses. Courier pricing and dispatch are not available yet.
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface-raised/60 px-4 py-3">
          <p className="text-2xl font-black text-white">{requests.isPending ? '—' : data?.total ?? 0}</p>
          <p className="text-xs text-gray-500">requests received</p>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-border bg-surface">
        <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-bold text-white">All courier requests</h2>
            <p className="mt-1 text-xs text-gray-500">
              Showing {data?.items.length ?? 0} of {data?.total ?? 0}
            </p>
          </div>
          <span className="rounded-full border border-gold/20 bg-gold/5 px-3 py-1 text-xs font-semibold text-gold">
            Early access
          </span>
        </div>

        {requests.isPending ? (
          <div className="space-y-3 p-5 sm:p-6" aria-label="Loading courier requests">
            {[0, 1, 2].map((item) => <div key={item} className="h-52 animate-pulse rounded-xl bg-surface-raised" />)}
          </div>
        ) : requests.isError ? (
          <div className="px-6 py-14 text-center">
            <p className="font-semibold text-white">Courier requests couldn&apos;t be loaded</p>
            <p className="mt-2 text-sm text-gray-400">{extractApiError(requests.error)}</p>
            <button
              type="button"
              onClick={() => void requests.refetch()}
              className="mt-5 inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-semibold text-white hover:border-gold/50"
            >
              <RefreshCw size={14} /> Try again
            </button>
          </div>
        ) : !data?.items.length ? (
          <div className="px-6 py-14 text-center">
            <Package size={28} className="mx-auto text-gray-500" />
            <h3 className="mt-4 font-bold text-white">No courier requests yet</h3>
            <p className="mt-2 text-sm text-gray-400">New requests submitted by customers will appear here.</p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {data.items.map((request) => (
              <li key={request.id} className="p-5 sm:p-6">
                <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-white">Request {request.id.slice(-8).toUpperCase()}</span>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                        request.status === 'submitted'
                          ? 'bg-blue-400/10 text-blue-300'
                          : 'bg-gray-400/10 text-gray-400'
                      }`}>
                        {request.status}
                      </span>
                      <span className="rounded-full border border-border bg-surface-raised px-2.5 py-1 text-xs capitalize text-gray-400">
                        {request.sizeCategory} parcel
                      </span>
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div className="flex gap-2 rounded-xl border border-border bg-surface-raised/40 p-3">
                        <MapPin size={15} className="mt-0.5 shrink-0 text-emerald-400" />
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">Pickup</p>
                          <p className="mt-1 break-words text-sm text-white">{request.pickupAddress}</p>
                        </div>
                      </div>
                      <div className="flex gap-2 rounded-xl border border-border bg-surface-raised/40 p-3">
                        <MapPin size={15} className="mt-0.5 shrink-0 text-gold" />
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">Delivery</p>
                          <p className="mt-1 break-words text-sm text-white">{request.dropoffAddress}</p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 rounded-xl border border-border bg-surface-raised/40 p-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">Parcel description</p>
                      <p className="mt-1 break-words text-sm leading-5 text-gray-200">{request.goodsDescription}</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="rounded-xl border border-border bg-surface-raised/40 p-4">
                      <div className="flex items-center gap-2">
                        <UserRound size={15} className="text-gold" />
                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Requested by</p>
                      </div>
                      {request.requestedBy ? (
                        <>
                          <p className="mt-2 font-semibold text-white">{request.requestedBy.name}</p>
                          <p className="mt-1 break-all text-xs text-gray-500">{request.requestedBy.email}</p>
                          {request.requestedBy.phone && (
                            <a href={`tel:${request.requestedBy.phone}`} className="mt-2 inline-flex items-center gap-1.5 text-xs text-gray-300 hover:text-gold">
                              <Phone size={12} /> {request.requestedBy.phone}
                            </a>
                          )}
                        </>
                      ) : (
                        <p className="mt-2 text-sm text-gray-500">Customer account unavailable</p>
                      )}
                    </div>
                    <div className="rounded-xl border border-border bg-surface-raised/40 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Recipient</p>
                      <p className="mt-2 font-semibold text-white">{request.recipientName}</p>
                      <a href={`tel:${request.recipientPhone}`} className="mt-1 inline-flex items-center gap-1.5 text-sm text-gray-300 hover:text-gold">
                        <Phone size={13} /> {request.recipientPhone}
                      </a>
                    </div>
                    <p className="flex items-center gap-2 text-xs text-gray-500">
                      <Clock3 size={13} className="text-gold" /> Received {formatDate(request.createdAt)}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}

        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border px-5 py-4 sm:px-6">
            <span className="text-xs text-gray-500">Page {page} of {data.totalPages}</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPage((value) => value - 1)}
                disabled={page <= 1}
                aria-label="Previous courier requests page"
                className="rounded-lg border border-border p-2 text-gray-300 hover:border-gold/40 disabled:opacity-40"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => setPage((value) => value + 1)}
                disabled={page >= data.totalPages}
                aria-label="Next courier requests page"
                className="rounded-lg border border-border p-2 text-gray-300 hover:border-gold/40 disabled:opacity-40"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
