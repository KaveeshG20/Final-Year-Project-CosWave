import { useAuthStore } from '../store/authStore';
import { authService } from '../services/authService';
import { useUIStore } from '../store/uiStore';
import type { LoginPayload, RegisterPayload } from '../types/user.types';

export function useAuth() {
  const { user, isAuthenticated, login: storeLogin, logout: storeLogout } = useAuthStore();
  const addToast = useUIStore((s) => s.addToast);

  const login = async (payload: LoginPayload) => {
    try {
      const res = await authService.login(payload);
      storeLogin(res.user, res.token);
      addToast('Logged in successfully', 'success');
      return res;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Login failed';
      addToast(message, 'error');
      throw err;
    }
  };

  const register = async (payload: RegisterPayload) => {
    try {
      const res = await authService.register(payload);
      storeLogin(res.user, res.token);
      addToast('Account created successfully', 'success');
      return res;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Registration failed';
      addToast(message, 'error');
      throw err;
    }
  };

  const logout = () => {
    storeLogout();
    addToast('Logged out', 'info');
  };

  return { user, isAuthenticated, login, register, logout };
}
