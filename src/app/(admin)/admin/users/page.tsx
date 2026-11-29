'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { listUsers, changeRole, changeStatus } from '@/lib/api/users';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import type { User, UserRole, UserStatus } from '@/types/user';
import toast from 'react-hot-toast';
import { extractApiError } from '@/lib/api/client';

export default function AdminUsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modals state
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [newRole, setNewRole] = useState<UserRole>('user');
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [newStatus, setNewStatus] = useState<UserStatus>('active');
  const [isUpdating, setIsUpdating] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-users', page, search, roleFilter, statusFilter],
    queryFn: async () => {
      const res = await listUsers({
        page,
        limit: 10,
        search: search || undefined,
        role: (roleFilter as UserRole) || undefined,
        status: (statusFilter as UserStatus) || undefined,
      });
      return res;
    },
  });

  const handleRoleChange = async () => {
    if (!selectedUser) return;
    try {
      setIsUpdating(true);
      await changeRole(selectedUser.id, newRole);
      toast.success(`Role updated to ${newRole}`);
      setIsRoleModalOpen(false);
      refetch();
    } catch (err) {
      toast.error(extractApiError(err) || 'Failed to update role');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleStatusChange = async () => {
    if (!selectedUser) return;
    try {
      setIsUpdating(true);
      await changeStatus(selectedUser.id, newStatus);
      toast.success(`Status updated to ${newStatus}`);
      setIsStatusModalOpen(false);
      refetch();
    } catch (err) {
      toast.error(extractApiError(err) || 'Failed to update status');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          User & Driver Management
        </h1>
        <p className="mt-1 text-sm text-white/50">
          Supervise user accounts, assign driver designations, and manage staff privileges.
        </p>
      </div>

      {/* Filter toolbar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full sm:max-w-xs">
          <Input
            placeholder="Search by name, email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-gold"
          >
            <option value="">All Roles</option>
            <option value="user">User</option>
            <option value="driver">Driver</option>
            <option value="sub_admin">Sub Admin</option>
            <option value="admin">Admin</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-gold"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="deactivated">Deactivated</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-border bg-surface">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-white">
            <thead className="border-b border-border bg-surface-raised text-xs uppercase text-white/50">
              <tr>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Phone</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Joined</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={6} className="px-6 py-4">
                      <Skeleton className="h-6 w-full" />
                    </td>
                  </tr>
                ))
              ) : data?.items?.length ? (
                data.items.map((u: User) => (
                  <tr key={u.id} className="hover:bg-white/[0.02]">
                    <td className="px-6 py-4">
                      <div className="font-medium text-white">{u.fullName}</div>
                      <div className="text-xs text-white/40">{u.email}</div>
                    </td>
                    <td className="px-6 py-4 text-white/70">
                      {u.phone || '—'}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={u.role} />
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={u.status} />
                    </td>
                    <td className="px-6 py-4 text-xs text-white/50">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => {
                          setSelectedUser(u);
                          setNewRole(u.role);
                          setIsRoleModalOpen(true);
                        }}
                        className="text-xs font-semibold text-gold hover:underline"
                      >
                        Role
                      </button>
                      <button
                        onClick={() => {
                          setSelectedUser(u);
                          setNewStatus(u.status);
                          setIsStatusModalOpen(true);
                        }}
                        className="text-xs font-semibold text-white/60 hover:text-white hover:underline"
                      >
                        Status
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-white/40">
                    No users found matching current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data && data.total > 10 && (
          <div className="flex items-center justify-between border-t border-border px-6 py-4">
            <span className="text-xs text-white/40">
              Showing page {page} of {Math.ceil(data.total / 10)}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page * 10 >= data.total}
                onClick={() => setPage(page + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Role Change Modal */}
      <Modal
        isOpen={isRoleModalOpen}
        onClose={() => setIsRoleModalOpen(false)}
        title="Update User Role"
        description={`Assign a new system authorization role for ${selectedUser?.fullName}.`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsRoleModalOpen(false)}>
              Cancel
            </Button>
            <Button isLoading={isUpdating} onClick={handleRoleChange}>
              Save Role
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <select
            value={newRole}
            onChange={(e) => setNewRole(e.target.value as UserRole)}
            className="w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-gold"
          >
            <option value="user">User (Passenger / Client)</option>
            <option value="driver">Driver (Fleet operator / Courier rider)</option>
            <option value="sub_admin">Sub Admin (Support / Fleet dispatcher)</option>
            <option value="admin">Admin (Full administrative privileges)</option>
          </select>
        </div>
      </Modal>

      {/* Status Change Modal */}
      <Modal
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        title="Update Account Status"
        description={`Update account standing for ${selectedUser?.fullName}.`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsStatusModalOpen(false)}>
              Cancel
            </Button>
            <Button isLoading={isUpdating} onClick={handleStatusChange}>
              Save Status
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <select
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value as UserStatus)}
            className="w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-gold"
          >
            <option value="active">Active (Full access)</option>
            <option value="suspended">Suspended (Temporarily blocked)</option>
            <option value="deactivated">Deactivated (Permanently closed)</option>
          </select>
        </div>
      </Modal>
    </div>
  );
}
