'use client';

import { useState } from 'react';
import { useAuthStore } from '@/store/auth';
import { useAuth } from '@/hooks/useAuth';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { getInitials } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user } = useAuthStore();
  const { logout, logoutAll } = useAuth();
  const [isLoggingOutAll, setIsLoggingOutAll] = useState(false);

  const handleLogoutAll = async () => {
    if (!confirm('Are you sure you want to log out from all devices?')) return;
    try {
      setIsLoggingOutAll(true);
      await logoutAll();
      toast.success('Logged out from all sessions');
    } catch (err: any) {
      toast.error('Failed to log out of all sessions');
    } finally {
      setIsLoggingOutAll(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
          Account Profile
        </h1>
        <p className="mt-1 text-sm text-white/50">
          Manage your account information and active login security.
        </p>
      </div>

      {/* Header Profile Card */}
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 rounded-2xl border border-border bg-surface p-6">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gold/15 text-2xl font-bold text-gold border border-gold/30">
          {getInitials(user.fullName || user.email)}
        </div>
        <div className="space-y-2 text-center sm:text-left flex-1">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
            <h2 className="text-xl font-bold text-white">{user.fullName}</h2>
            <Badge variant={user.role} />
            <Badge variant={user.status} />
          </div>
          <p className="text-sm text-white/60">{user.email}</p>
          {user.createdAt && (
            <p className="text-xs text-white/40">
              Member since {new Date(user.createdAt).toLocaleDateString()}
            </p>
          )}
        </div>
      </div>

      {/* Details Form (Read-only / Editable) */}
      <div className="rounded-2xl border border-border bg-surface p-6 space-y-4">
        <h3 className="text-base font-semibold text-white">Personal Details</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Full Name" value={user.fullName} readOnly className="opacity-90" />
          <Input label="Email Address" value={user.email} readOnly className="opacity-90" />
          <Input label="Phone Number" value={user.phoneNumber || 'Not specified'} readOnly className="opacity-90" />
          <Input label="Account Role" value={user.role} readOnly className="opacity-90 capitalize" />
        </div>
      </div>

      {/* Security Actions */}
      <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6 space-y-4">
        <h3 className="text-base font-semibold text-white">Session Security</h3>
        <p className="text-sm text-white/60">
          If you suspect unauthorized access, you can terminate all other active device tokens immediately.
        </p>
        <div className="flex flex-wrap gap-4 pt-2">
          <Button
            type="button"
            variant="danger"
            isLoading={isLoggingOutAll}
            onClick={handleLogoutAll}
          >
            Logout From All Devices
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={logout}
          >
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
}
