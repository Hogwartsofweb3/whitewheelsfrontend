'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Save, ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';
import { extractApiError } from '@/lib/api/client';
import { getSetting, listSettings, updateSetting, type SettingKey } from '@/lib/api/operations';
import { useAuthStore } from '@/store/auth';

const GROUPS: { key: SettingKey; label: string; description: string }[] = [
  { key: 'booking', label: 'Booking rules', description: 'Passenger cap, supported origins, lead times and expiry windows.' },
  { key: 'pricing', label: 'Pricing policy', description: 'Fees, margins, home region, fuel assumptions, holidays and quote duration.' },
  { key: 'payments', label: 'Payment options', description: 'Deposit policy, payment channels and provider routing order.' },
  { key: 'refunds', label: 'Refund policy', description: 'Refund windows and line items that cannot be refunded.' },
  { key: 'permissions', label: 'Role permissions', description: 'Permission-to-role assignments. Only an admin may change these.' },
];

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const role = useAuthStore((state) => state.user?.role);
  const isAdmin = role === 'admin';
  const settings = useQuery({ queryKey: ['admin-settings'], queryFn: listSettings });
  const [selected, setSelected] = useState<SettingKey>('booking');
  const [valueText, setValueText] = useState('');
  const selectedSetting = useQuery({
    queryKey: ['admin-setting', selected],
    queryFn: () => getSetting(selected),
    enabled: !settings.isPending && !settings.isError,
  });
  const current = selectedSetting.data ?? settings.data?.find((item) => item.key === selected);

  useEffect(() => {
    if (current) setValueText(JSON.stringify(current.value, null, 2));
  }, [current]);

  const save = useMutation({
    mutationFn: (value: Record<string, unknown>) => updateSetting(selected, value),
    onSuccess: () => {
      toast.success(`${selected} settings saved`);
      void queryClient.invalidateQueries({ queryKey: ['admin-settings'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-setting', selected] });
    },
    onError: (error) => toast.error(extractApiError(error)),
  });

  function submit() {
    let parsed: unknown;
    try {
      parsed = JSON.parse(valueText);
    } catch (error) {
      toast.error(error instanceof Error ? `Invalid JSON: ${error.message}` : 'Invalid JSON');
      return;
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      toast.error('Settings must be a JSON object');
      return;
    }
    save.mutate(parsed as Record<string, unknown>);
  }

  const group = GROUPS.find((item) => item.key === selected)!;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section className="rounded-3xl border border-border bg-surface p-6 sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gold">Configuration</p>
        <h1 className="mt-2 text-3xl font-black text-white">Platform settings</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-gray-400">
          The API validates every saved group. Nested objects and arrays are replaced as a whole; review the current value before saving.
        </p>
      </section>

      <div className="grid gap-5 lg:grid-cols-[250px_1fr]">
        <nav aria-label="Settings groups" className="h-fit space-y-1 rounded-2xl border border-border bg-surface p-3">
          {GROUPS.filter((item) => item.key !== 'permissions' || isAdmin).map((item) => (
            <button
              type="button"
              key={item.key}
              onClick={() => setSelected(item.key)}
              aria-current={selected === item.key ? 'true' : undefined}
              className={`w-full rounded-xl px-3 py-3 text-left text-sm font-semibold transition-colors ${
                selected === item.key ? 'bg-gold/10 text-gold' : 'text-gray-400 hover:bg-surface-raised hover:text-white'
              }`}
            >
              {item.label}
              <span className="mt-1 block text-xs font-normal text-gray-500">{item.description}</span>
            </button>
          ))}
        </nav>

        <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white">{group.label}</h2>
              <p className="mt-1 text-sm text-gray-400">{group.description}</p>
            </div>
            {current && (
              <span className="rounded-full border border-border px-3 py-1 text-xs text-gray-500">
                Version {current.version}{current.updatedAt ? ` · updated ${new Date(current.updatedAt).toLocaleString('en-NG')}` : ' · default values'}
              </span>
            )}
          </div>

          {settings.isPending ? (
            <div className="mt-5 h-80 animate-pulse rounded-xl bg-surface-raised" />
          ) : settings.isError ? (
            <div role="alert" className="mt-5 rounded-xl border border-red-400/20 p-5 text-sm text-red-200">
              Settings couldn&apos;t be loaded: {extractApiError(settings.error)}
              <button type="button" onClick={() => void settings.refetch()} className="ml-3 text-gold underline">Retry</button>
            </div>
          ) : (
            <>
              {selectedSetting.isError && <p role="alert" className="mt-4 text-sm text-red-200">This group could not be loaded: {extractApiError(selectedSetting.error)}</p>}
              {selected === 'permissions' && (
                <div className="mt-5 flex gap-2 rounded-xl border border-orange-300/20 bg-orange-300/5 p-4 text-xs leading-5 text-orange-100">
                  <ShieldAlert size={16} className="mt-0.5 shrink-0" />
                  Changing these values affects live authorization. Keep at least one trusted admin with settings and user-management access.
                </div>
              )}
              {selected === 'booking' && (
                <p className="mt-4 rounded-lg border border-gold/20 bg-gold/5 px-3 py-2 text-xs text-gold">
                  The current passenger request cap is <strong>{String(current?.value.maxPassengersPerBooking ?? 'unknown')}</strong>. Existing database settings are updated only when you save this group.
                </p>
              )}
              <label htmlFor="settings-json" className="mt-5 block text-xs font-semibold uppercase tracking-wide text-gray-500">Settings JSON</label>
              <textarea
                id="settings-json"
                spellCheck={false}
                value={valueText}
                onChange={(event) => setValueText(event.target.value)}
                className="mt-2 min-h-[420px] w-full rounded-xl border border-border bg-surface-dark p-4 font-mono text-xs leading-5 text-gray-200 outline-none focus:border-gold"
              />
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-gray-500">Money values use kobo. This update is audit logged.</p>
                <button type="button" onClick={submit} disabled={save.isPending || !valueText.trim()} className="inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-3 text-sm font-bold text-black disabled:opacity-50">
                  <Save size={15} /> {save.isPending ? 'Saving…' : 'Save settings'}
                </button>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
