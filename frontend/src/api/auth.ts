import { post, get } from './client';
import type { User, LoginRequest, RegisterRequest, TokenResponse } from '../types/auth';

export const authApi = {
  login: async (data: LoginRequest): Promise<TokenResponse> => {
    return await post('/api/v1/auth/login', data);
  },

  register: async (data: RegisterRequest): Promise<User> => {
    return await post('/api/v1/auth/register', data);
  },

  logout: async (): Promise<void> => {
    return await post('/api/v1/auth/logout');
  },

  getMe: async (): Promise<User> => {
    return await get('/api/v1/auth/me');
  },
};