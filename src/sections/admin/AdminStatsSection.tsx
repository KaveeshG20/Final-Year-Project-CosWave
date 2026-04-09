import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminService, type AdminStats } from '../../services/adminService';
import Spinner from '../../components/ui/Spinner';

const STAT_ICONS = [
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>,
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>,
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg>,
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>,
];

export default function AdminStatsSection() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getStats().then(setStats).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-20 flex justify-center"><Spinner size="lg" /></div>;
  }

  const cards = [
    { label: 'Total Users', value: stats?.totalUsers ?? 0, link: '/admin/users' },
    { label: 'Portfolio Items', value: stats?.totalPortfolio ?? 0, link: '/admin/content' },
    { label: 'Projects', value: stats?.totalProjects ?? 0 },
    { label: 'Events', value: stats?.totalEvents ?? 0 },
    { label: 'Suspended', value: stats?.suspendedUsers ?? 0, link: '/admin/users' },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-[#a1a1aa] mb-2">Overview</p>
        <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-[#18181b]">Dashboard</h1>
        <p className="text-[#71717a] text-sm mt-1">Platform overview and management</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        {cards.map((card, i) => {
          const inner = (
            <div className="bg-white rounded-[5px] border border-[#e4e4e7] p-5 hover:shadow-md hover:border-[#d4d4d8] transition-all duration-300 group">
              <div className="w-10 h-10 rounded-[5px] bg-[#f4f4f5] text-[#18181b] flex items-center justify-center mb-3">
                {STAT_ICONS[i]}
              </div>
              <p className="font-display text-3xl font-bold text-[#18181b] leading-none">{card.value}</p>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#a1a1aa] mt-2">{card.label}</p>
            </div>
          );
          return card.link ? (
            <Link key={card.label} to={card.link}>{inner}</Link>
          ) : (
            <div key={card.label}>{inner}</div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-[#a1a1aa] mb-4">Quick Actions</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link to="/admin/users" className="bg-white rounded-[5px] border border-[#e4e4e7] p-6 hover:shadow-md hover:border-[#d4d4d8] transition-all duration-300 group">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-[5px] bg-[#18181b] text-white flex items-center justify-center flex-shrink-0">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-[#18181b]">Manage Users</h3>
                <p className="text-sm text-[#71717a] mt-0.5">View, suspend, or delete user accounts</p>
              </div>
              <svg className="w-5 h-5 text-[#d4d4d8] group-hover:text-[#71717a] group-hover:translate-x-1 transition-all ml-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          </Link>
          <Link to="/admin/content" className="bg-white rounded-[5px] border border-[#e4e4e7] p-6 hover:shadow-md hover:border-[#d4d4d8] transition-all duration-300 group">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-[5px] bg-[#18181b] text-white flex items-center justify-center flex-shrink-0">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-[#18181b]">Moderate Content</h3>
                <p className="text-sm text-[#71717a] mt-0.5">Review and manage portfolio submissions</p>
              </div>
              <svg className="w-5 h-5 text-[#d4d4d8] group-hover:text-[#71717a] group-hover:translate-x-1 transition-all ml-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
