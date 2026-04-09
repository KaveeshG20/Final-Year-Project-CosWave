import { useEffect, useCallback, useRef } from 'react';
import { notificationService } from '../services/notificationService';
import { useNotificationStore } from '../store/notificationStore';

const POLL_INTERVAL = 30_000; // 30 seconds

export function useNotifications(userId?: string) {
  const { notifications, unreadCount, setNotifications, markRead, markAllRead } = useNotificationStore();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchNotifications = useCallback(async () => {
    if (!userId) return;
    try {
      const data = await notificationService.getAll(userId);
      setNotifications(data);
    } catch {
      // silently fail — user might be logged out
    }
  }, [userId, setNotifications]);

  useEffect(() => {
    fetchNotifications();

    // Poll every 30s
    intervalRef.current = setInterval(fetchNotifications, POLL_INTERVAL);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchNotifications]);

  const handleMarkRead = async (id: string) => {
    await notificationService.markRead(id);
    markRead(id);
  };

  const handleMarkAllRead = async () => {
    if (!userId) return;
    await notificationService.markAllRead(userId);
    markAllRead();
  };

  return { notifications, unreadCount, refetch: fetchNotifications, markRead: handleMarkRead, markAllRead: handleMarkAllRead };
}
