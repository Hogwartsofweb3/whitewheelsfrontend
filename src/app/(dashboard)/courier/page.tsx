'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Clock, MapPin, Package, Send, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { extractApiError } from '@/lib/api/client';
import {
  createCourierRequest,
  listCourierRequests,
  toE164,
  type ParcelSize,
} from '@/lib/api/courier';

const SIZES: { id: ParcelSize; label: string; desc: string }[] = [
  { id: 'small', label: 'Small', desc: 'Envelopes, keys, docs' },
  { id: 'medium', label: 'Medium', desc: 'Shoebox, small electronics' },
  { id: 'large', label: 'Large', desc: 'Box up to 15kg' },
];

const EMPTY_FORM = { pickup: '', dropoff: '', recipientName: '', recipientPhone: '', description: '' };

type FormErrors = Partial<Record<keyof typeof EMPTY_FORM, string>>;

/** Same minimums as the API, so users see problems before submitting. */
function validate(form: typeof EMPTY_FORM): FormErrors {
  const errors: FormErrors = {};
  if (form.pickup.trim().length < 5) errors.pickup = 'Enter the full pickup address';
  if (form.dropoff.trim().length < 5) errors.dropoff = 'Enter the full delivery address';
  if (form.recipientName.trim().length < 2) errors.recipientName = "Enter the recipient's name";
  if (!toE164(form.recipientPhone)) errors.recipientPhone = 'Enter a valid number, e.g. 0801 234 5678';
  if (form.description.trim().length < 3) errors.description = "Tell us what you're sending";
  return errors;
}

export default function CourierPage() {
  const queryClient = useQueryClient();
  const [size, setSize] = useState<ParcelSize>('small');
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});

  const requests = useQuery({ queryKey: ['courier-requests'], queryFn: listCourierRequests });

  const submit = useMutation({
    mutationFn: createCourierRequest,
    onSuccess: () => {
      toast.success("Request received. We'll add pricing and payment for it soon.");
      setForm(EMPTY_FORM);
      setSize('small');
      void queryClient.invalidateQueries({ queryKey: ['courier-requests'] });
    },
    onError: (err) => toast.error(extractApiError(err)),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      toast.error('Please check the highlighted fields');
      return;
    }
    submit.mutate({
      pickupAddress: form.pickup.trim(),
      dropoffAddress: form.dropoff.trim(),
      goodsDescription: form.description.trim(),
      sizeCategory: size,
      recipientName: form.recipientName.trim(),
      recipientPhone: toE164(form.recipientPhone)!,
    });
  };

  const set = (key: keyof typeof EMPTY_FORM) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [key]: e.target.value });
    if (errors[key]) setErrors({ ...errors, [key]: undefined });
  };

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl">Courier & Parcel Delivery</h1>
        <p className="mt-1 text-sm text-white/50">Door-to-door delivery of documents and parcels.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <form onSubmit={handleSubmit} noValidate className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border border-border bg-surface p-6 space-y-4">
            <h2 className="text-base font-semibold text-white">Route Details</h2>
            <Input label="Pickup Address *" placeholder="e.g. 14 Adeola Odeku St, Victoria Island, Lagos"
              value={form.pickup} onChange={set('pickup')} error={errors.pickup} />
            <Input label="Delivery Address *" placeholder="e.g. Bodija, Ibadan, Oyo State"
              value={form.dropoff} onChange={set('dropoff')} error={errors.dropoff} />
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 space-y-4">
            <h2 className="text-base font-semibold text-white">Recipient Info</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Recipient Full Name *" placeholder="Receiver name"
                value={form.recipientName} onChange={set('recipientName')} error={errors.recipientName} />
              <Input label="Recipient Phone *" placeholder="0801 234 5678" inputMode="tel"
                value={form.recipientPhone} onChange={set('recipientPhone')} error={errors.recipientPhone} />
            </div>
            <Input label="Parcel Contents & Instructions *" placeholder="e.g. Legal documents, fragile"
              value={form.description} onChange={set('description')} error={errors.description} />
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 space-y-4">
            <h2 className="text-base font-semibold text-white">Parcel Size</h2>
            <div className="grid grid-cols-3 gap-3">
              {SIZES.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => setSize(item.id)}
                  aria-pressed={size === item.id}
                  className={`flex flex-col items-start rounded-xl border p-4 text-left transition-all ${
                    size === item.id
                      ? 'border-gold bg-gold/10 text-white'
                      : 'border-border bg-surface-raised text-white/70 hover:border-white/20'
                  }`}
                >
                  <span className="font-semibold">{item.label}</span>
                  <span className="mt-1 text-xs text-white/40">{item.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <Button type="submit" size="lg" fullWidth isLoading={submit.isPending}>
            Submit Courier Request
          </Button>
        </form>

        <div className="space-y-6">
          {/* What happens now: an honest description of the service today */}
          <div className="rounded-2xl border border-gold/30 bg-gold/5 p-6">
            <div className="flex items-center gap-2 text-gold">
              <Sparkles size={18} />
              <h3 className="font-semibold text-white">Early access</h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              Courier is new. You can send us your request today; online pricing and payment for parcels are
              being added next.
            </p>
            <ol className="mt-4 space-y-3 border-t border-gold/20 pt-4 text-xs text-white/60">
              <li className="flex gap-2"><Send size={14} className="mt-0.5 shrink-0 text-gold" /> Submit the pickup, delivery and recipient details.</li>
              <li className="flex gap-2"><Package size={14} className="mt-0.5 shrink-0 text-gold" /> Your request is saved and listed below.</li>
              <li className="flex gap-2"><Clock size={14} className="mt-0.5 shrink-0 text-gold" /> Pricing and payment will appear here once they go live.</li>
            </ol>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6">
            <h4 className="text-sm font-semibold text-white">Moving a lot at once?</h4>
            <p className="mt-2 text-xs leading-relaxed text-white/50">
              For bulky or inter-state loads, book a dedicated Toyota Hiace or Coaster from New Booking.
            </p>
          </div>
        </div>
      </div>

      <section className="rounded-2xl border border-border bg-surface p-6">
        <h2 className="text-base font-semibold text-white">Your courier requests</h2>
        {requests.isLoading ? (
          <p className="mt-3 text-sm text-white/50">Loading…</p>
        ) : requests.isError ? (
          <p className="mt-3 text-sm text-white/50">Couldn&apos;t load your requests right now.</p>
        ) : !requests.data?.items.length ? (
          <p className="mt-3 text-sm text-white/50">No requests yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-border">
            {requests.data.items.map((r) => (
              <li key={r.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 truncate text-sm text-white">
                    <MapPin size={14} className="shrink-0 text-gold" />
                    {r.pickupAddress} → {r.dropoffAddress}
                  </p>
                  <p className="mt-0.5 text-xs text-white/50">
                    {r.goodsDescription} · {r.sizeCategory} · to {r.recipientName}
                  </p>
                </div>
                <span className="shrink-0 text-xs text-white/50">
                  {new Date(r.createdAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' })} · Awaiting pricing
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
