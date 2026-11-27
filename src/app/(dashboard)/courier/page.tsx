'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import toast from 'react-hot-toast';

export default function CourierPage() {
  const router = useRouter();
  const [size, setSize] = useState<'small' | 'medium' | 'large'>('small');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    pickup: '',
    dropoff: '',
    recipientName: '',
    recipientPhone: '',
    description: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.pickup || !form.dropoff || !form.recipientPhone) {
      toast.error('Please complete required pickup and delivery details');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      toast.success('Courier request submitted to escrow! Delivery code generated.');
      router.push('/bookings');
    }, 1200);
  };

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
          Courier & Parcel Dispatch
        </h1>
        <p className="mt-1 text-sm text-white/50">
          Fast point-to-point delivery across Southwest Nigeria with secure escrow protection.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-2">
          {/* Pickup & Delivery */}
          <div className="rounded-2xl border border-border bg-surface p-6 space-y-4">
            <h2 className="text-base font-semibold text-white">Route Details</h2>
            <Input
              label="Pickup Address *"
              placeholder="e.g. 14 Victoria Island, Lagos"
              value={form.pickup}
              onChange={(e) => setForm({ ...form, pickup: e.target.value })}
            />
            <Input
              label="Delivery Address *"
              placeholder="e.g. Bodija, Ibadan, Oyo State"
              value={form.dropoff}
              onChange={(e) => setForm({ ...form, dropoff: e.target.value })}
            />
          </div>

          {/* Recipient details */}
          <div className="rounded-2xl border border-border bg-surface p-6 space-y-4">
            <h2 className="text-base font-semibold text-white">Recipient Info</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Recipient Full Name"
                placeholder="Receiver name"
                value={form.recipientName}
                onChange={(e) => setForm({ ...form, recipientName: e.target.value })}
              />
              <Input
                label="Recipient Phone *"
                placeholder="+234 801 234 5678"
                value={form.recipientPhone}
                onChange={(e) => setForm({ ...form, recipientPhone: e.target.value })}
              />
            </div>
            <Input
              label="Parcel Contents & Instructions"
              placeholder="e.g. Important legal documents / Fragile package"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          {/* Parcel Size */}
          <div className="rounded-2xl border border-border bg-surface p-6 space-y-4">
            <h2 className="text-base font-semibold text-white">Parcel Size</h2>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'small', label: 'Small', desc: 'Envelopes, keys, docs' },
                { id: 'medium', label: 'Medium', desc: 'Shoebox, small electronics' },
                { id: 'large', label: 'Large', desc: 'Box up to 15kg' },
              ].map((item) => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => setSize(item.id as any)}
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

          <Button type="submit" size="lg" fullWidth isLoading={isSubmitting}>
            Request Courier Dispatch
          </Button>
        </form>

        {/* Escrow Guarantee Info Card */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-gold/30 bg-gold/5 p-6">
            <div className="flex items-center gap-3 text-gold">
              <svg className="h-6 w-6 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <h3 className="font-semibold text-white">Escrow & Anti-Fraud</h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              Payment is held securely in escrow. Funds are never released to the rider until delivery is confirmed.
            </p>

            <div className="mt-4 space-y-3 border-t border-gold/20 pt-4 text-xs text-white/60">
              <div className="flex gap-2">
                <span className="text-gold font-bold">1.</span>
                <span>A confidential Delivery Confirmation Code is given only to you.</span>
              </div>
              <div className="flex gap-2">
                <span className="text-gold font-bold">2.</span>
                <span>The rider provides timestamped GPS & photo evidence upon destination arrival.</span>
              </div>
              <div className="flex gap-2">
                <span className="text-gold font-bold">3.</span>
                <span>Recipient shares the code at handoff to unlock rider payout.</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6">
            <h4 className="text-sm font-semibold text-white">Need multi-city dispatch?</h4>
            <p className="mt-2 text-xs leading-relaxed text-white/50">
              For oversized cargo or inter-state bulk freight, consider booking a dedicated Toyota Hiace bus from our Fleet bookings tab.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
