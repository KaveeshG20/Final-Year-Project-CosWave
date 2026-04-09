import { useState, useCallback } from 'react';
import { adminService, type AdminStats } from '../services/adminService';
import type { User } from '../types/user.types';

export function useAdminStats() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(false);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getStats();
      setStats(data);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, []);

  return { stats, loading, refetch: fetch };
}

export function useAdminUsers() {
  const [users, setUsers] = useState<(User & { display_name: string; username: string })[]>([]);
  const [loading, setLoading] = useState(false);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getUsers();
      setUsers(data);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, []);

  const suspend = async (userId: string) => {
    await adminService.suspendUser(userId);
    setUsers(prev => prev.map(u => u._id === userId ? { ...u, is_suspended: true } : u));
  };

  const unsuspend = async (userId: string) => {
    await adminService.unsuspendUser(userId);
    setUsers(prev => prev.map(u => u._id === userId ? { ...u, is_suspended: false } : u));
  };

  const deleteUser = async (userId: string) => {
    await adminService.deleteUser(userId);
    setUsers(prev => prev.filter(u => u._id !== userId));
  };

  return { users, loading, refetch: fetch, suspend, unsuspend, deleteUser };
}

export function useAdminContent() {
  const [content, setContent] = useState<import('../types/portfolio.types').PortfolioItem[]>([]);
  const [loading, setLoading] = useState(false);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getAllContent();
      setContent(data);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, []);

  const deleteContent = async (id: string) => {
    await adminService.deleteContent(id);
    setContent(prev => prev.filter(c => c._id !== id));
  };

  return { content, loading, refetch: fetch, deleteContent };
}
