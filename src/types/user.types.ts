export type UserRole = 'user' | 'admin';

export interface User {
  _id: string;
  email: string;
  role: UserRole;
  is_suspended: boolean;
  created_at: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  display_name: string;
}
