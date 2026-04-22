import { useState } from 'react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../../hooks/useNotifications';
import { useAuthStore } from '../../store/authStore';
import SectionWrapper from '../../components/layout/SectionWrapper';
import { formatRelativeTime } from '../../utils/formatDate';
import type { Notification, NotificationType } from '../../types/notification.types';

// ─── type config ────────────────────────────────────────────────────────────

const TYPE_CONFIG: Record<NotificationType, { color: string; dim: string; label: string; icon: ReactNode }> = {
  task_assigned: {
    color: '#818cf8', dim: 'rgba(129,140,248,0.12)', label: 'Assigned',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
      </svg>
    ),
  },
  task_due: {
    color: '#fbbf24', dim: 'rgba(251,191,36,0.12)', label: 'Due Soon',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
      </svg>
    ),
  },
  task_overdue: {
    color: '#f87171', dim: 'rgba(248,113,113,0.12)', label: 'Overdue',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
        <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
      </svg>
    ),
  },
  project_deadline: {
    color: '#34d399', dim: 'rgba(52,211,153,0.12)', label: 'Project',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/>
      </svg>
    ),
  },
  event_deadline: {
    color: '#a78bfa', dim: 'rgba(167,139,250,0.12)', label: 'Event',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
        <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
      </svg>
    ),
  },
  invited: {
    color: '#67e8f9', dim: 'rgba(103,232,249,0.12)', label: 'Invited',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
        <polyline points="22,6 12,13 2,6"/>
      </svg>
    ),
  },
  badge_earned: {
    color: '#f59e0b', dim: 'rgba(245,158,11,0.12)', label: 'Badge',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1L12 2z"/>
      </svg>
    ),
  },
};

type FilterTab = 'all' | 'unread' | 'tasks' | 'projects' | 'events' | 'achievements';

const FILTER_TABS: { key: FilterTab; label: string }[] = [
  { key: 'all',      label: 'All' },
  { key: 'unread',   label: 'Unread' },
  { key: 'tasks',    label: 'Tasks' },
  { key: 'projects', label: 'Projects' },
  { key: 'events',   label: 'Events' },
  { key: 'achievements', label: 'Badges' },
];

// ─── helpers ────────────────────────────────────────────────────────────────

function getNotificationLink(notif: Notification): string | null {
  if (notif.payload.task_id && notif.payload.project_id) return `/projects/${notif.payload.project_id}/tasks`;
  if (notif.payload.project_id) return `/projects/${notif.payload.project_id}`;
  if (notif.payload.event_id) return `/events/${notif.payload.event_id}`;
  return null;
}

function getNotificationMessage(notif: Notification): string {
  if (notif.payload.message) return notif.payload.message;
  if (notif.payload.title) {
    switch (notif.type) {
      case 'task_due':         return `Task "${notif.payload.title}" is due soon`;
      case 'task_overdue':     return `Task "${notif.payload.title}" is overdue`;
      case 'task_assigned':    return `You were assigned "${notif.payload.title}"`;
      case 'project_deadline': return `Project "${notif.payload.title}" deadline approaching`;
      case 'event_deadline':   return `Event "${notif.payload.title}" registration closing soon`;
      case 'invited':          return `You were invited to "${notif.payload.title}"`;
      case 'badge_earned':     return notif.payload.message || `New badge unlocked: ${notif.payload.badge_name || 'Achievement'}`;
      default:                 return notif.payload.title;
    }
  }
  return notif.type.replace(/_/g, ' ');
}

function groupByTime(notifications: Notification[]): { label: string; items: Notification[] }[] {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterdayStart = new Date(todayStart.getTime() - 86400000);

  const today: Notification[] = [];
  const yesterday: Notification[] = [];
  const earlier: Notification[] = [];

  notifications.forEach((n) => {
    const d = new Date(n.created_at);
    if (d >= todayStart) today.push(n);
    else if (d >= yesterdayStart) yesterday.push(n);
    else earlier.push(n);
  });

  return [
    { label: 'Today', items: today },
    { label: 'Yesterday', items: yesterday },
    { label: 'Earlier', items: earlier },
  ].filter((g) => g.items.length > 0);
}

function filterNotifications(notifications: Notification[], tab: FilterTab): Notification[] {
  switch (tab) {
    case 'unread':   return notifications.filter((n) => !n.read_at);
    case 'tasks':    return notifications.filter((n) => n.type.startsWith('task_'));
    case 'projects': return notifications.filter((n) => n.type === 'project_deadline' || n.type === 'invited');
    case 'events':   return notifications.filter((n) => n.type === 'event_deadline');
    case 'achievements': return notifications.filter((n) => n.type === 'badge_earned');
    default:         return notifications;
  }
}

// ─── notification card ───────────────────────────────────────────────────────

function NotifCard({ notif, onClick }: { notif: Notification; onClick: () => void }) {
  const cfg = TYPE_CONFIG[notif.type] ?? TYPE_CONFIG.task_due;
  const isUnread = !notif.read_at;
  const link = getNotificationLink(notif);

  return (
    <div
      onClick={onClick}
      className="group relative flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all duration-200 overflow-hidden"
      style={{
        borderColor: isUnread ? `${cfg.color}30` : 'rgba(255,255,255,0.06)',
        background: isUnread ? cfg.dim : 'rgba(255,255,255,0.015)',
      }}
    >
      {/* Left accent bar for unread */}
      {isUnread && (
        <div
          className="absolute left-0 top-0 bottom-0 w-0.5"
          style={{ background: cfg.color }}
        />
      )}

      {/* Icon bubble */}
      <div
        className="shrink-0 w-9 h-9 rounded-lg flex items-center justify-center mt-0.5"
        style={{ background: cfg.dim, color: cfg.color, border: `1px solid ${cfg.color}25` }}
      >
        {cfg.icon}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className={`text-sm leading-snug mb-1 ${isUnread ? 'text-white' : 'text-white/60'}`}>
          {getNotificationMessage(notif)}
        </p>
        <div className="flex items-center gap-3 flex-wrap">
          <span className="font-mono text-[10px] text-white/30">{formatRelativeTime(notif.created_at)}</span>
          {link && (
            <span className="font-mono text-[10px] underline" style={{ color: cfg.color + 'aa' }}>
              View →
            </span>
          )}
        </div>
      </div>

      {/* Type badge */}
      <div className="flex flex-col items-end gap-2 shrink-0">
        <span
          className="font-mono text-[9px] uppercase tracking-[0.15em] px-2 py-0.5 rounded-full"
          style={{ color: cfg.color, background: cfg.dim, border: `1px solid ${cfg.color}25` }}
        >
          {cfg.label}
        </span>
        {isUnread && (
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: cfg.color }} />
        )}
      </div>
    </div>
  );
}

// ─── empty state ─────────────────────────────────────────────────────────────

function EmptyState({ tab }: { tab: FilterTab }) {
  const messages: Record<FilterTab, string> = {
    all:      'No notifications yet',
    unread:   "You're all caught up",
    tasks:    'No task notifications',
    projects: 'No project notifications',
    events:   'No event notifications',
    achievements: 'No badge notifications',
  };
  return (
    <div className="text-center py-20 rounded-xl border border-dashed border-white/6">
      <div className="w-12 h-12 rounded-full border border-white/8 flex items-center justify-center mx-auto mb-4">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-white/20">
          <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"/>
        </svg>
      </div>
      <p className="text-white/30 text-sm font-mono">{messages[tab]}</p>
    </div>
  );
}

// ─── main section ─────────────────────────────────────────────────────────────

export default function NotificationsListSection() {
  const user = useAuthStore((s) => s.user);
  const { notifications, markRead, markAllRead } = useNotifications(user?._id);
  const navigate = useNavigate();
  const [tab, setTab] = useState<FilterTab>('all');

  const unreadCount   = notifications.filter((n) => !n.read_at).length;
  const filtered      = filterNotifications(notifications, tab);
  const groups        = groupByTime(filtered);

  const tabCounts: Record<FilterTab, number> = {
    all:      notifications.length,
    unread:   unreadCount,
    tasks:    notifications.filter((n) => n.type.startsWith('task_')).length,
    projects: notifications.filter((n) => n.type === 'project_deadline' || n.type === 'invited').length,
    events:   notifications.filter((n) => n.type === 'event_deadline').length,
    achievements: notifications.filter((n) => n.type === 'badge_earned').length,
  };

  const handleClick = async (notif: Notification) => {
    if (!notif.read_at) await markRead(notif._id);
    const link = getNotificationLink(notif);
    if (link) navigate(link);
  };

  return (
    <SectionWrapper>
      <div className="max-w-2xl mx-auto py-8">

        {/* Header */}
        <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-4">Inbox</p>
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-4xl sm:text-5xl font-black tracking-tight">Notifications</h1>
            <p className="text-white/40 text-sm mt-1 font-mono">
              {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
            </p>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="font-mono text-[11px] uppercase tracking-wider text-white/40 hover:text-white border border-white/8 hover:border-white/20 px-4 py-2 rounded-lg transition-all duration-200 shrink-0"
            >
              Mark all read
            </button>
          )}
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1 p-1 rounded-xl border border-white/6 bg-white/2 w-fit mb-8 flex-wrap">
          {FILTER_TABS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition-all duration-200 flex items-center gap-2 ${
                tab === key ? 'bg-white text-black font-bold' : 'text-white/40 hover:text-white'
              }`}
            >
              {label}
              {tabCounts[key] > 0 && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  tab === key ? 'bg-black/10' : 'bg-white/6 text-white/30'
                }`}>
                  {tabCounts[key]}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Notification groups */}
        {filtered.length === 0 ? (
          <EmptyState tab={tab} />
        ) : (
          <div className="space-y-8">
            {groups.map((group) => (
              <div key={group.label}>
                {/* Group label */}
                <div className="flex items-center gap-3 mb-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/25">{group.label}</span>
                  <div className="flex-1 h-px bg-white/4" />
                </div>
                <div className="space-y-2">
                  {group.items.map((notif) => (
                    <NotifCard key={notif._id} notif={notif} onClick={() => handleClick(notif)} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </SectionWrapper>
  );
}
