import type { Project, ProjectCreatePayload, ProjectUpdatePayload, ProjectMember, InvitePayload } from '../types/project.types';
import api from '../lib/axios';
import { useAuthStore } from '../store/authStore';

export const projectService = {
  async getAll(_userId: string): Promise<Project[]> {
    // The backend identifies the user from the JWT token and returns their projects
    const response = await api.get('/projects');
    return response.data.data;
  },

  async getById(id: string): Promise<Project> {
    const response = await api.get(`/projects/${id}`);
    return response.data.data;
  },

  async create(_userId: string, payload: ProjectCreatePayload): Promise<Project> {
    const response = await api.post('/projects', payload);
    return response.data.data;
  },

  async update(id: string, _userId: string, payload: ProjectUpdatePayload): Promise<Project> {
    const response = await api.put(`/projects/${id}`, payload);
    return response.data.data;
  },

  async delete(id: string, _userId: string): Promise<void> {
    await api.delete(`/projects/${id}`);
  },

  async getMembers(projectId: string): Promise<ProjectMember[]> {
    const response = await api.get(`/projects/${projectId}/members`);
    return response.data.data;
  },

  async invite(projectId: string, _userId: string, payload: InvitePayload): Promise<ProjectMember> {
    const response = await api.post(`/projects/${projectId}/invite`, payload);
    return response.data.data;
  },

  async getMemberRole(projectId: string, _userId: string): Promise<string | null> {
    try {
      const response = await api.get(`/projects/${projectId}/members`);
      const members: ProjectMember[] = response.data.data;
      // The backend knows the current user from the JWT; find their role
      // We fetch all members and look for the current user
      // Alternatively the backend could expose a dedicated endpoint
      const currentUserId = useAuthStore.getState().user?._id;
      const member = members.find(m => m.user_id === currentUserId);
      return member?.role || null;
    } catch {
      return null;
    }
  },

  async removeMember(projectId: string, _requesterId: string, targetUserId: string): Promise<void> {
    await api.delete(`/projects/${projectId}/members/${targetUserId}`);
  },
};
