import { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { useUIStore } from '../../store/uiStore';
import Spinner from '../../components/ui/Spinner';
import type { User } from '../../types/user.types';

type AdminUser = User & { display_name: string; username: string };

export default function AdminUsersSection() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState<string>('all');
  const { addToast } = useUIStore();

  const fetchUsers = () => {
    setLoading(true);
    adminService.getUsers().then(setUsers).finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleSuspend = async (userId: string, suspended: boolean) => {
    try {
      if (suspended) {
        await adminService.unsuspendUser(userId);
        addToast('User unsuspended', 'success');
      } else {
        await adminService.suspendUser(userId);
        addToast('User suspended', 'success');
      }
      fetchUsers();
    } catch {
      addToast('Action failed', 'error');
    }
  };

  const handleDelete = async (userId: string) => {
    if (!confirm('Permanently delete this user?')) return;
    try {
      await adminService.deleteUser(userId);
      addToast('User deleted', 'success');
      fetchUsers();
    } catch {
      addToast('Failed to delete', 'error');
    }
  };

  const filtered = users.filter((u) => {
    const matchesSearch =
      u.display_name.toLowerCase().includes(search.toLowerCase()) ||
      u.username.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = filterRole === 'all' || u.role === filterRole;
    return matchesSearch && matchesRole;
  });

  const activeCount = users.filter((u) => !u.is_suspended).length;
  const suspendedCount = users.filter((u) => u.is_suspended).length;

  if (loading) {
    return <div className="py-20 flex justify-center"><Spinner size="lg" /></div>;
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-[#a1a1aa] mb-2">Management</p>
        <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-[#18181b]">Users</h1>
        <p className="text-[#71717a] text-sm mt-1">{users.length} registered users</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-[5px] border border-[#e4e4e7] p-4">
          <p className="font-display text-2xl font-bold text-[#18181b]">{users.length}</p>
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#a1a1aa] mt-1">Total</p>
        </div>
        <div className="bg-white rounded-[5px] border border-[#e4e4e7] p-4">
          <p className="font-display text-2xl font-bold text-[#18181b]">{activeCount}</p>
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#a1a1aa] mt-1">Active</p>
        </div>
        <div className="bg-white rounded-[5px] border border-[#e4e4e7] p-4">
          <p className="font-display text-2xl font-bold text-[#18181b]">{suspendedCount}</p>
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#a1a1aa] mt-1">Suspended</p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-[5px] border border-[#e4e4e7] p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a1a1aa]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
            </svg>
            <input
              type="text"
              placeholder="Search by name, username, or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-[5px] border border-[#e4e4e7] bg-[#f4f4f5] text-sm text-[#18181b] placeholder:text-[#a1a1aa] focus:outline-none focus:ring-2 focus:ring-[#18181b]/10 focus:border-[#d4d4d8] transition-all"
            />
          </div>
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="px-4 py-2.5 rounded-[5px] border border-[#e4e4e7] bg-[#f4f4f5] text-sm text-[#18181b] focus:outline-none focus:ring-2 focus:ring-[#18181b]/10 cursor-pointer"
          >
            <option value="all">All Roles</option>
            <option value="admin">Admin</option>
            <option value="user">User</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-[5px] border border-[#e4e4e7] overflow-hidden">
        {/* Table Header */}
        <div className="hidden sm:grid grid-cols-12 gap-4 font-mono text-[10px] uppercase tracking-wider text-[#a1a1aa] border-b border-[#e4e4e7] px-5 py-3 bg-[#fafafa]">
          <div className="col-span-3">User</div>
          <div className="col-span-3">Email</div>
          <div className="col-span-2">Role</div>
          <div className="col-span-1">Status</div>
          <div className="col-span-3 text-right">Actions</div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-12 text-center">
            <svg className="w-12 h-12 mx-auto text-[#d4d4d8] mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1">
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" />
            </svg>
            <p className="text-[#a1a1aa] text-sm">No users found</p>
          </div>
        ) : (
          filtered.map((u) => (
            <div key={u._id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-center px-5 py-4 border-b border-[#f4f4f5] last:border-b-0 hover:bg-[#fafafa] transition-colors">
              {/* User Info */}
              <div className="sm:col-span-3 flex items-center gap-3">
                <div className="w-9 h-9 rounded-[5px] bg-[#18181b] text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                  {u.display_name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="font-display font-semibold text-sm text-[#18181b] truncate">{u.display_name}</p>
                  <p className="font-mono text-[11px] text-[#a1a1aa]">@{u.username}</p>
                </div>
              </div>

              {/* Email */}
              <div className="sm:col-span-3">
                <p className="text-sm text-[#71717a] truncate">{u.email}</p>
              </div>

              {/* Role */}
              <div className="sm:col-span-2">
                <span className={`inline-flex items-center font-mono text-[10px] uppercase tracking-[0.15em] px-2.5 py-1 rounded-[5px] border ${
                  u.role === 'admin'
                    ? 'bg-[#18181b] text-white border-[#18181b]'
                    : 'bg-[#f4f4f5] text-[#71717a] border-[#e4e4e7]'
                }`}>
                  {u.role}
                </span>
              </div>

              {/* Status */}
              <div className="sm:col-span-1">
                {u.is_suspended ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#71717a]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#a1a1aa]" />
                    Off
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#18181b]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#18181b]" />
                    On
                  </span>
                )}
              </div>

              {/* Actions */}
              <div className="sm:col-span-3 flex gap-2 justify-end">
                {u.role !== 'admin' && (
                  <>
                    <button
                      onClick={() => handleSuspend(u._id, !!u.is_suspended)}
                      className={`px-3 py-1.5 rounded-[5px] text-[11px] font-medium transition-all duration-200 border ${
                        u.is_suspended
                          ? 'bg-white text-[#18181b] border-[#e4e4e7] hover:bg-[#f4f4f5]'
                          : 'bg-[#f4f4f5] text-[#71717a] border-[#e4e4e7] hover:bg-[#e4e4e7]'
                      }`}
                    >
                      {u.is_suspended ? 'Unsuspend' : 'Suspend'}
                    </button>
                    <button
                      onClick={() => handleDelete(u._id)}
                      className="px-3 py-1.5 rounded-[5px] text-[11px] font-medium bg-[#18181b] text-white hover:bg-[#27272a] transition-all duration-200"
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer info */}
      <div className="mt-4 text-right">
        <p className="font-mono text-[10px] text-[#a1a1aa]">
          Showing {filtered.length} of {users.length} users
        </p>
      </div>
    </div>
  );
}
