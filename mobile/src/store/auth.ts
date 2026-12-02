import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import type { User } from '@/lib/types';

const TOKEN_KEY = 'techstore.jwt';
const USER_KEY = 'techstore.user';

type AuthState = {
  token: string | null;
  user: User | null;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  setSession: (token: string, user: User) => Promise<void>;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  hydrated: false,

  hydrate: async () => {
    try {
      const [token, user] = await Promise.all([
        SecureStore.getItemAsync(TOKEN_KEY),
        SecureStore.getItemAsync(USER_KEY),
      ]);
      set({ token, user: user ? JSON.parse(user) : null, hydrated: true });
    } catch {
      set({ token: null, user: null, hydrated: true });
    }
  },

  setSession: async (token, user) => {
    set({ token, user });
    await Promise.all([
      SecureStore.setItemAsync(TOKEN_KEY, token),
      SecureStore.setItemAsync(USER_KEY, JSON.stringify(user)),
    ]);
  },

  logout: async () => {
    set({ token: null, user: null });
    await Promise.all([
      SecureStore.deleteItemAsync(TOKEN_KEY),
      SecureStore.deleteItemAsync(USER_KEY),
    ]);
  },
}));

export const useIsLoggedIn = () => useAuthStore((s) => !!s.token);
