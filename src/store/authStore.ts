import { create } from 'zustand';
import type { User } from '../types/user.types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  setUser: (user: User) => void;
}

export const useAuthStore = create<AuthState>((set) => {
  // Restore from localStorage
  const storedToken = localStorage.getItem('coswave_token');
  const storedUser = localStorage.getItem('coswave_user');
  
  return {
    user: storedUser ? JSON.parse(storedUser) : null,
    token: storedToken,
    isAuthenticated: !!storedToken,

    login: (user, token) => {
      localStorage.setItem('coswave_token', token);
      localStorage.setItem('coswave_user', JSON.stringify(user));
      set({ user, token, isAuthenticated: true });
    },

    logout: () => {
      localStorage.removeItem('coswave_token');
      localStorage.removeItem('coswave_user');
      set({ user: null, token: null, isAuthenticated: false });
    },

    setUser: (user) => {
      localStorage.setItem('coswave_user', JSON.stringify(user));
      set({ user });
    },
  };
});
