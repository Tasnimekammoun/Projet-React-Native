import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createHash } from 'react-native-quick-crypto';
import type { User } from '@/types';
import { mmkvStorage } from './storage';

type AuthStatus = 'idle' | 'loading' | 'success' | 'error';

interface AuthState {
  status: AuthStatus;
  users: User[];
  session: User | null;
  error: string | null;
  hasHydrated: boolean;
  register: (name: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  clearError: () => void;
  setHasHydrated: (hasHydrated: boolean) => void;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function hashPassword(password: string): string {
  return createHash('sha256').update(password).digest('hex');
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      status: 'idle',
      users: [],
      session: null,
      error: null,
      hasHydrated: false,
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
      register: async (name, email, password) => {
        set({ status: 'loading', error: null });
        await Promise.resolve();
        const normalizedEmail = normalizeEmail(email);
        const existing = get().users.find(
          (user) => normalizeEmail(user.email) === normalizedEmail,
        );
        if (existing) {
          set({ status: 'error', error: 'Cet email est deja utilise.' });
          return;
        }
        const user: User = {
          id: `user-${Date.now()}-${get().users.length + 1}`,
          name: name.trim(),
          email: normalizedEmail,
          passwordHash: hashPassword(password),
        };
        set({
          users: [...get().users, user],
          session: user,
          status: 'success',
          error: null,
        });
      },
      login: async (email, password) => {
        set({ status: 'loading', error: null });
        await Promise.resolve();
        const normalizedEmail = normalizeEmail(email);
        const passwordHash = hashPassword(password);
        const user = get().users.find(
          (candidate) =>
            normalizeEmail(candidate.email) === normalizedEmail &&
            candidate.passwordHash === passwordHash,
        );
        if (!user) {
          set({ status: 'error', error: 'Identifiants incorrects' });
          return;
        }
        set({ session: user, status: 'success', error: null });
      },
      logout: () => set({ session: null, status: 'idle', error: null }),
      clearError: () => set({ error: null }),
    }),
    {
      name: 'cooknote-auth',
      storage: createJSONStorage(() => mmkvStorage),
      partialize: (state) => ({
        users: state.users,
        session: state.session,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
