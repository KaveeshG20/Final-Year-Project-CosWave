import { useState, useEffect, useCallback } from 'react';
import { taskService } from '../services/taskService';
import type { Task, TaskCreatePayload, TaskUpdatePayload } from '../types/task.types';

export function useTasks(projectId?: string, userId?: string) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const data = await taskService.getByProject(projectId);
      setTasks(data);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, [projectId]);

  useEffect(() => { fetch(); }, [fetch]);

  const create = async (payload: TaskCreatePayload) => {
    if (!projectId) return;
    const task = await taskService.create(projectId, userId || '', payload);
    setTasks(prev => [...prev, task]);
    return task;
  };

  const update = async (taskId: string, payload: TaskUpdatePayload) => {
    const task = await taskService.update(taskId, payload);
    setTasks(prev => prev.map(t => t._id === taskId ? task : t));
    return task;
  };

  const updateStatus = async (taskId: string, status: Task['status']) => {
    const task = await taskService.updateStatus(taskId, status);
    setTasks(prev => prev.map(t => t._id === taskId ? task : t));
    return task;
  };

  const remove = async (taskId: string) => {
    await taskService.delete(taskId);
    setTasks(prev => prev.filter(t => t._id !== taskId));
  };

  return { tasks, loading, refetch: fetch, create, update, updateStatus, remove };
}
