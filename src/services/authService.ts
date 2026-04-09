import type { User, AuthResponse, LoginPayload, RegisterPayload } from '../types/user.types';
import api from '../lib/axios';

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const response = await api.post('/auth/login', payload);
    return response.data.data;
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const response = await api.post('/auth/register', payload);
    return response.data.data;
  },

  async getMe(_userId: string): Promise<User> {
    const response = await api.get('/auth/me');
    return response.data.data.user;
  },
};
