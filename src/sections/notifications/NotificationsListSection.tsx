import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../../hooks/useNotifications';
import { useAuthStore } from '../../store/authStore';
import SectionWrapper from '../../components/layout/SectionWrapper';
import Button from '../../components/ui/Button';
import { formatRelativeTime } from '../../utils/formatDate';
import type { Notification } from '../../types/notification.types';

function getNotificationLink(notif: Notification): string | null {
  if (notif.payload.task_id && notif.payload.project_id) {
    return `/projects/${notif.payload.project_id}/tasks`;
  }
  if (notif.payload.project_id) {
    return `/projects/${notif.payload.project_id}`;
  }
  if (notif.payload.event_id) {
    return `/events/${notif.payload.event_id}`;
  }
  return null;
}

function getNotificationMessage(notif: Notification): string {
  if (notif.payload.message) return notif.payload.message;
  if (notif.payload.title) {
    switch (notif.type) {
      case 'task_due': return `Task "${notif.payload.title}" is due soon`;
      case 'task_overdue': return `Task "${notif.payload.title}" is overdue`;
      case 'task_assigned': return `You were assigned task "${notif.payload.title}"`;
      case 'project_deadline': return `Project "${notif.payload.title}" deadline approaching`;
      case 'event_deadline': return `Event "${notif.payload.title}" registration closing soon`;
      case 'invited': return `You were invited to "${notif.payload.title}"`;
      default: return notif.payload.title;
    }
  }
  return notif.type.replace(/_/g, ' ');
}

export default function NotificationsListSection() {
  const user = useAuthStore((s) => s.user);
  const { notifications, markRead, markAllRead } = useNotifications(user?._id);
  const navigate = useNavigate();

  const unreadCount = notifications.filter((n) => !n.read_at).length;

  const handleClick = async (notif: Notification) => {
    if (!notif.read_at) {
      await markRead(notif._id);
    }
    const link = getNotificationLink(notif);
    if (link) {
      navigate(link);
    }
  };

  return (
    <SectionWrapper>
      <div className="max-w-2xl mx-auto py-8">
        {/* Header */}
        <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-4">Notifications</p>
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-10 sm:mb-12">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-1">Notifications</h1>
            <p className="text-white/50 text-sm">
              {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
            </p>
          </div>
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllRead}>Mark all read</Button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="text-center py-20 rounded-lg border border-white/[0.06] bg-white/[0.02]">
            <p className="text-white/50">No notifications yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map((notif) => (
              <div
                key={notif._id}
                onClick={() => handleClick(notif)}
                className={`flex items-start gap-4 p-4 rounded-lg border transition-all duration-300 cursor-pointer ${
                  notif.read_at
                    ? 'border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04]'
                    : 'border-white/[0.12] bg-white/[0.04]'
                }`}
              >
                <span className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${notif.read_at ? 'bg-white/20' : 'bg-white'}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm mb-1">{getNotificationMessage(notif)}</p>
                  <p className="font-mono text-xs text-white/40">{formatRelativeTime(notif.created_at)}</p>
                  {getNotificationLink(notif) && (
                    <p className="text-[10px] text-white/40 mt-1 underline">Click to view &rarr;</p>
                  )}
                </div>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/70 bg-white/[0.06] px-3 py-1 rounded-full border border-white/[0.08] flex-shrink-0">
                  {notif.type.replace(/_/g, ' ')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </SectionWrapper>
  );
}
