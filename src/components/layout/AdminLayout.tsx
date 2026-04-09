import { NavLink } from 'react-router-dom';
import type { ReactNode } from 'react';

const NAV_ITEMS = [
  {
    to: '/admin',
    label: 'Dashboard',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
  },
  {
    to: '/admin/users',
    label: 'Users',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
      </svg>
    ),
  },
  {
    to: '/admin/content',
    label: 'Content',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
        <polyline points="22,6 12,13 2,6" />
      </svg>
    ),
  },
  {
    to: '/admin/registrations',
    label: 'Registrations',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 11l-3 3-2-2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen bg-[#f4f4f5]">
      <div className="flex">
        {/* Sidebar */}
        <aside className="hidden lg:flex flex-col w-60 min-h-screen border-r border-[#e4e4e7] bg-white px-3 py-6 flex-shrink-0 sticky top-0 h-screen overflow-y-auto">
          <div className="px-3 mb-6">
            <h2 className="font-display text-sm font-bold text-[#18181b] tracking-tight">Admin Panel</h2>
            <p className="text-[11px] text-[#a1a1aa] font-mono mt-0.5">CosWave Management</p>
          </div>

          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/admin'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-[5px] text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-[#18181b] text-white'
                      : 'text-[#71717a] hover:bg-[#f4f4f5] hover:text-[#18181b]'
                  }`
                }
              >
                {item.icon}
                <span className="font-display">{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="mt-auto pt-6 px-3 border-t border-[#e4e4e7]">
            <p className="text-[10px] text-[#a1a1aa] font-mono">CosWave v1.0.0</p>
          </div>
        </aside>

        {/* Mobile nav */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#e4e4e7] flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/admin'}
              className={({ isActive }) =>
                `flex-1 flex flex-col items-center gap-1 py-3 text-[10px] font-mono transition-colors ${
                  isActive ? 'text-[#18181b]' : 'text-[#a1a1aa]'
                }`
              }
            >
              {item.icon}
              {item.label}
            </NavLink>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 px-6 lg:px-10 py-8 pb-24 lg:pb-8">
          {children}
        </div>
      </div>
    </main>
  );
}
