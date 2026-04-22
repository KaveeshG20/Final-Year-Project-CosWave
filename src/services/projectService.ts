import type { Project, ProjectCreatePayload, ProjectUpdatePayload, ProjectMember, InvitePayload } from '../types/project.types';
import api from '../lib/axios';

export const projectService = {
  async getAll(): Promise<Project[]> {
    const response = await api.get('/projects');
    return response.data.data;
  },

  async getById(id: string): Promise<Project> {
    const response = await api.get(`/projects/${id}`);
    return response.data.data;
  },

  async create(payload: ProjectCreatePayload): Promise<Project> {
    const response = await api.post('/projects', payload);
    return response.data.data;
  },

  async update(id: string, payload: ProjectUpdatePayload): Promise<Project> {
    const response = await api.put(`/projects/${id}`, payload);
    return response.data.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/projects/${id}`);
  },

  async getMembers(projectId: string): Promise<ProjectMember[]> {
    const response = await api.get(`/projects/${projectId}/members`);
    return response.data.data;
  },

  async invite(projectId: string, payload: InvitePayload): Promise<ProjectMember> {
    const response = await api.post(`/projects/${projectId}/invite`, payload);
    return response.data.data;
  },

  async removeMember(projectId: string, targetUserId: string): Promise<void> {
    await api.delete(`/projects/${projectId}/members/${targetUserId}`);
  },
};
