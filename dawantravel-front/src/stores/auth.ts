import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserVO } from '@/types';
import { setToken } from '@/api/client';

interface AuthState {
  token: string | null;
  user: UserVO | null;
  setAuth: (token: string, user: UserVO) => void;
  setUser: (user: UserVO) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setAuth: (token, user) => {
        setToken(token);
        set({ token, user });
      },
      setUser: (user) => set({ user }),
      logout: () => {
        setToken(null);
        set({ token: null, user: null });
      },
    }),
    {
      name: 'dawan-auth',
      partialize: (s) => ({ token: s.token, user: s.user }),
    },
  ),
);
