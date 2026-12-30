import type { User } from '../types';
import { DEMO_STUDIO_USER } from '../stores/authStore';
import { apiClient, USE_MOCK_API } from './api';

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

interface AuthResponse {
  user: User;
  token: string | null;
}

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    if (USE_MOCK_API) {
      await new Promise((r) => setTimeout(r, 420));
      return {
        user: {
          ...DEMO_STUDIO_USER,
          email: payload.email.trim() || DEMO_STUDIO_USER.email,
        },
        token: 'dev-session-active',
      };
    }
    const { data } = await apiClient.post<AuthResponse>('/auth/login', payload);
    return data;
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    if (USE_MOCK_API) {
      await new Promise((r) => setTimeout(r, 480));
      return {
        user: {
          ...DEMO_STUDIO_USER,
          id: `usr_${Date.now()}`,
          name: payload.name.trim(),
          email: payload.email.trim(),
          plan: 'Starter',
          creditsAvailable: 250,
          creditsUsed: 0,
          monthlyCredits: 250,
          createdAt: new Date().toISOString(),
        },
        token: 'dev-session-active',
      };
    }
    const { data } = await apiClient.post<AuthResponse>('/auth/register', payload);
    return data;
  },

  async requestPasswordReset(email: string): Promise<{ message: string }> {
    if (USE_MOCK_API) {
      await new Promise((r) => setTimeout(r, 400));
      return {
        message: `If an account exists for ${email}, recovery instructions have been queued.`,
      };
    }
    const { data } = await apiClient.post<{ message: string }>('/auth/forgot-password', { email });
    return data;
  },
};
