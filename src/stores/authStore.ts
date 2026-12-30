import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '../types';
import { STUDIO_ASSETS } from '../utils/assets';

export const DEMO_STUDIO_USER: User = {
  id: 'usr_maya_01',
  name: 'Maya Chen',
  email: 'maya.chen@studioworkspace.io',
  avatarUrl: STUDIO_ASSETS.avatar,
  plan: 'Creator',
  creditsAvailable: 680,
  creditsUsed: 320,
  monthlyCredits: 1000,
  createdAt: '2026-09-14T09:00:00Z',
};

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  token: string | null;
  setSession: (user: User, token?: string | null) => void;
  updateUser: (patch: Partial<User>) => void;
  deductCredits: (amount: number) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      // Initializes a demo studio workspace session so visitors can explore immediately;
      // signing out clears session state and activates the protected route redirect to /login.
      user: DEMO_STUDIO_USER,
      isAuthenticated: true,
      token: 'dev-session-active',
      setSession: (user, token = null) =>
        set({
          user,
          isAuthenticated: true,
          token,
        }),
      updateUser: (patch) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...patch } : null,
        })),
      deductCredits: (amount) =>
        set((state) => {
          if (!state.user) return state;
          const safeAmount = Math.max(0, amount);
          return {
            user: {
              ...state.user,
              creditsAvailable: Math.max(0, state.user.creditsAvailable - safeAmount),
              creditsUsed: state.user.creditsUsed + safeAmount,
            },
          };
        }),
      logout: () =>
        set({
          user: null,
          isAuthenticated: false,
          token: null,
        }),
    }),
    {
      name: 'ai-movie-studio-session',
      // Only persist non-sensitive display profile and session flag (never passwords/secrets)
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
