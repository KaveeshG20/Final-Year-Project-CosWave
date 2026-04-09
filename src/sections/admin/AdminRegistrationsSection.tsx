import { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import type { AdminRegistration } from '../../services/adminService';
import { useUIStore } from '../../store/uiStore';
import Spinner from '../../components/ui/Spinner';

export default function AdminRegistrationsSection() {
  const [registrations, setRegistrations] = useState<AdminRegistration[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterEvent, setFilterEvent] = useState<string>('all');
  const { addToast } = useUIStore();

  const fetchRegistrations = () => {
    setLoading(true);
    adminService.getRegistrations().then(setRegistrations).finally(() => setLoading(false));
  };

  useEffect(() => { fetchRegistrations(); }, []);

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await adminService.updateRegistrationStatus(id, status);
      addToast(`Registration ${status}`, 'success');
      fetchRegistrations();
    } catch {
      addToast('Failed to update', 'error');
    }
  };

  const events = ['all', ...Array.from(new Set(registrations.map((r) => r.event_title)))];

  const filtered = registrations.filter((r) => {
    const matchesSearch =
      r.display_name.toLowerCase().includes(search.toLowerCase()) ||
      r.user_email.toLowerCase().includes(search.toLowerCase()) ||
      r.event_title.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus === 'all' || r.status === filterStatus;
    const matchesEvent = filterEvent === 'all' || r.event_title === filterEvent;
    return matchesSearch && matchesStatus && matchesEvent;
  });

  const statusCounts = {
    all: registrations.length,
    registered: registrations.filter((r) => r.status === 'registered').length,
    pending: registrations.filter((r) => r.status === 'pending').length,
    cancelled: registrations.filter((r) => r.status === 'cancelled').length,
  };

  if (loading) {
    return <div className="py-20 flex justify-center"><Spinner size="lg" /></div>;
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-[#a1a1aa] mb-2">Event Management</p>
        <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-[#18181b]">Registrations</h1>
        <p className="text-[#71717a] text-sm mt-1">{registrations.length} total registrations</p>
      </div>

      {/* Status tabs */}
      <div className="flex gap-2 mb-6">
        {(['all', 'registered', 'pending', 'cancelled'] as const).map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-4 py-2 rounded-[5px] text-xs font-mono uppercase tracking-wider transition-all duration-200 ${
              filterStatus === status
                ? 'bg-[#18181b] text-white'
                : 'bg-white border border-[#e4e4e7] text-[#71717a] hover:border-[#d4d4d8] hover:text-[#18181b]'
            }`}
          >
            {status} ({statusCounts[status]})
          </button>
        ))}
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
              placeholder="Search by name, email, or event..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-[5px] border border-[#e4e4e7] bg-[#f4f4f5] text-sm text-[#18181b] placeholder:text-[#a1a1aa] focus:outline-none focus:ring-2 focus:ring-[#18181b]/10 focus:border-[#d4d4d8] transition-all"
            />
          </div>
          <select
            value={filterEvent}
            onChange={(e) => setFilterEvent(e.target.value)}
            className="px-4 py-2.5 rounded-[5px] border border-[#e4e4e7] bg-[#f4f4f5] text-sm text-[#18181b] focus:outline-none focus:ring-2 focus:ring-[#18181b]/10 cursor-pointer"
          >
            {events.map((evt) => (
              <option key={evt} value={evt}>
                {evt === 'all' ? 'All Events' : evt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Registrations List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-[5px] border border-[#e4e4e7] py-16 text-center">
          <svg className="w-12 h-12 mx-auto text-[#d4d4d8] mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1">
            <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
            <circle cx="9" cy="7" r="4" />
          </svg>
          <p className="text-[#a1a1aa] text-sm">No registrations found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((reg) => (
            <div
              key={reg._id}
              className="bg-white rounded-[5px] border border-[#e4e4e7] p-4 hover:shadow-md hover:border-[#d4d4d8] transition-all duration-300 group"
            >
              <div className="flex items-center gap-4">
                {/* User avatar */}
                <div className="w-10 h-10 rounded-full bg-[#f4f4f5] border border-[#e4e4e7] flex items-center justify-center flex-shrink-0">
                  <span className="font-display font-bold text-sm text-[#71717a]">
                    {(reg.display_name || reg.user_email)[0].toUpperCase()}
                  </span>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h3 className="font-display font-bold text-sm text-[#18181b] truncate">
                      {reg.display_name || reg.user_email}
                    </h3>
                    {/* Status badge */}
                    <span className={`inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.15em] px-2.5 py-0.5 rounded-[5px] border flex-shrink-0 ${
                      reg.status === 'registered'
                        ? 'bg-[#f4f4f5] text-[#18181b] border-[#e4e4e7]'
                        : reg.status === 'pending'
                        ? 'bg-[#fafafa] text-[#a1a1aa] border-[#e4e4e7]'
                        : 'bg-[#fafafa] text-[#d4d4d8] border-[#e4e4e7]'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        reg.status === 'registered' ? 'bg-[#18181b]' : reg.status === 'pending' ? 'bg-[#a1a1aa]' : 'bg-[#d4d4d8]'
                      }`} />
                      {reg.status}
                    </span>
                  </div>
                  <p className="font-mono text-[11px] text-[#a1a1aa]">
                    {reg.event_title} · {reg.event_location}
                    {reg.event_datetime && ` · ${new Date(reg.event_datetime).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`}
                  </p>
                  <p className="font-mono text-[10px] text-[#d4d4d8] mt-0.5">
                    {reg.user_email} · Registered {new Date(reg.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                  {reg.status !== 'registered' && (
                    <button
                      onClick={() => handleStatusChange(reg._id, 'registered')}
                      className="px-3 py-1.5 rounded-[5px] text-[11px] font-medium bg-[#18181b] text-white hover:bg-[#27272a] transition-all duration-200"
                    >
                      Approve
                    </button>
                  )}
                  {reg.status !== 'cancelled' && (
                    <button
                      onClick={() => handleStatusChange(reg._id, 'cancelled')}
                      className="px-3 py-1.5 rounded-[5px] text-[11px] font-medium border border-[#e4e4e7] text-[#71717a] hover:bg-[#f4f4f5] transition-all duration-200"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Footer info */}
      <div className="mt-4 text-right">
        <p className="font-mono text-[10px] text-[#a1a1aa]">
          Showing {filtered.length} of {registrations.length} registrations
        </p>
      </div>
    </div>
  );
}
