import type { Task, TaskCreatePayload, TaskUpdatePayload } from '../types/task.types';
import api from '../lib/axios';

export const taskService = {
  async getByProject(projectId: string): Promise<Task[]> {
    const response = await api.get(`/tasks/project/${projectId}`);
    return response.data.data;
  },

  async create(projectId: string, _userId: string, payload: TaskCreatePayload): Promise<Task> {
    const response = await api.post(`/tasks/project/${projectId}`, payload);
    return response.data.data;
  },

  async update(taskId: string, payload: TaskUpdatePayload): Promise<Task> {
    const response = await api.put(`/tasks/${taskId}`, payload);
    return response.data.data;
  },

  async delete(taskId: string): Promise<void> {
    await api.delete(`/tasks/${taskId}`);
  },

  async updateStatus(taskId: string, status: Task['status']): Promise<Task> {
    const response = await api.put(`/tasks/${taskId}`, { status });
    return response.data.data;
  },
};
