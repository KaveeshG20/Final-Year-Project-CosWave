import type { Profile, ProfileUpdatePayload } from '../types/profile.types';
import api from '../lib/axios';

export const profileService = {
  async getByUsername(username: string): Promise<Profile> {
    const response = await api.get(`/profiles/${username}`);
    return response.data.data;
  },

  async getByUserId(_userId: string): Promise<Profile> {
    // The backend GET /profiles/me returns the authenticated user's profile
    const response = await api.get('/profiles/me');
    return response.data.data;
  },

  async update(_userId: string, payload: ProfileUpdatePayload): Promise<Profile> {
    const response = await api.put('/profiles/me', payload);
    return response.data.data;
  },

  async uploadAvatar(_userId: string, file: File): Promise<string> {
    const formData = new FormData();
    formData.append('avatar', file);
    const response = await api.post('/profiles/me/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data.data.avatar_url;
  },

  async getAll(): Promise<Profile[]> {
    const response = await api.get('/profiles');
    return response.data.data;
  },
};
