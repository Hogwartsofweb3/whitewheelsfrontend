'use client';

import { useState, type FormEvent } from 'react';
import { LockKeyhole, Mail, Save, ShieldCheck, UserRound } from 'lucide-react';
import { useAuthStore } from '@/store/auth';
import { useAuth } from '@/hooks/useAuth';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { updateMyProfile } from '@/lib/api/users';
import { extractApiError } from '@/lib/api/client';
import { getInitials } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user } = useAuthStore();
  const { logout, logoutAll } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [isSaving, setIsSaving] = useState(false);
  const [isLoggingOutAll, setIsLoggingOutAll] = useState(false);
  const hasProfileChanges =
    fullName.trim() !== user?.fullName || phone.trim() !== (user?.phone ?? '');

  const handleProfileSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user || !hasProfileChanges) return;
    try {
      setIsSaving(true);
      const updated = await updateMyProfile({
        fullName: fullName.trim(),
        phone: phone.trim() || null,
      });
      useAuthStore.setState({ user: updated });
      setFullName(updated.fullName);
      setPhone(updated.phone ?? '');
      toast.success('Profile updated');
    } catch (error) {
      toast.error(extractApiError(error));
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogoutAll = async () => {
    if (!confirm('Are you sure you want to log out from all devices?')) return;
    try {
      setIsLoggingOutAll(true);
      await logoutAll();
      toast.success('Logged out from all sessions');
    } catch {
      toast.error('Failed to log out of all sessions');
    } finally {
      setIsLoggingOutAll(false);
    }
  };

  if (!user) return null;

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <header className="flex flex-col gap-5 rounded-3xl border border-border bg-surface p-6 sm:flex-row sm:items-center sm:p-8">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gold/10 text-xl font-bold text-gold ring-1 ring-inset ring-gold/20">
          {getInitials(user.fullName || user.email)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">{user.fullName}</h1>
            <Badge variant={user.status} />
          </div>
          <p className="mt-1 truncate text-sm text-gray-400">{user.email}</p>
          <p className="mt-3 text-xs text-gray-500">
            Member since {new Date(user.createdAt).toLocaleDateString('en-NG', { month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-border bg-surface-raised/60 px-3 py-2">
          <ShieldCheck size={16} className="text-emerald-400" />
          <span className="text-xs font-medium text-gray-300">Account protected</span>
        </div>
      </header>

      <form onSubmit={handleProfileSave} className="overflow-hidden rounded-2xl border border-border bg-surface">
        <div className="border-b border-border px-6 py-5 sm:px-7">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/10 text-gold">
              <UserRound size={18} />
            </span>
            <div>
              <h2 className="font-bold text-white">Personal details</h2>
              <p className="mt-0.5 text-xs text-gray-500">Update how we identify and contact you.</p>
            </div>
          </div>
        </div>

        <div className="grid gap-5 p-6 sm:grid-cols-2 sm:p-7">
          <Input
            label="Full name"
            autoComplete="name"
            required
            minLength={2}
            maxLength={100}
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
          />
          <Input
            label="Phone number"
            type="tel"
            autoComplete="tel"
            placeholder="+2348012345678"
            hint="Use international format, for example +2348012345678."
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
          <Input
            label="Email address"
            type="email"
            value={user.email}
            readOnly
            leftIcon={<Mail size={16} />}
            hint="Email changes require verification and aren’t available here."
            className="cursor-not-allowed opacity-75"
          />
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-white/80">Account role</span>
            <div className="flex min-h-[46px] items-center justify-between rounded-lg border border-border bg-surface-raised/50 px-4">
              <Badge variant={user.role} />
              <LockKeyhole size={15} className="text-gray-500" aria-hidden="true" />
            </div>
            <p className="text-xs text-gray-500">Roles are assigned by an administrator and cannot be changed here.</p>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-border bg-surface-raised/30 px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <p className="text-xs text-gray-500">Your account role and email stay protected.</p>
          <Button type="submit" isLoading={isSaving} disabled={!hasProfileChanges}>
            <Save size={16} className="mr-2" />
            Save changes
          </Button>
        </div>
      </form>

      <section className="rounded-2xl border border-border bg-surface p-6 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <LockKeyhole size={17} className="text-gold" />
              <h2 className="font-bold text-white">Session security</h2>
            </div>
            <p className="mt-2 max-w-xl text-sm leading-6 text-gray-400">
              Sign out of this device or revoke all other active sessions if you think your account may be at risk.
            </p>
          </div>
          <div className="flex shrink-0 flex-nowrap items-center gap-3">
            <Button
              type="button"
              variant="danger"
              isLoading={isLoggingOutAll}
              onClick={handleLogoutAll}
              className="whitespace-nowrap max-sm:h-9 max-sm:px-3 max-sm:text-xs"
            >
              Sign out everywhere
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={logout}
              className="whitespace-nowrap max-sm:h-9 max-sm:px-3 max-sm:text-xs"
            >
              Sign out
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
