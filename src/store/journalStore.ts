import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { JournalEntry } from '@/types';
import { useAuthStore } from './authStore';
import { mmkvStorage } from './storage';

interface JournalState {
  entriesByUser: Record<string, JournalEntry[]>;
  hasHydrated: boolean;
  addEntry: (entry: Omit<JournalEntry, 'id'>) => void;
  deleteEntry: (entryId: string) => void;
  setHasHydrated: (hasHydrated: boolean) => void;
}

export const useJournalStore = create<JournalState>()(
  persist(
    (set, get) => ({
      entriesByUser: {},
      hasHydrated: false,
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
      addEntry: (entry) => {
        const userId = useAuthStore.getState().session?.id;
        if (!userId) return;
        const completeEntry: JournalEntry = {
          ...entry,
          id: `entry-${Date.now()}`,
        };
        set({
          entriesByUser: {
            ...get().entriesByUser,
            [userId]: [
              completeEntry,
              ...(get().entriesByUser[userId] ?? []),
            ],
          },
        });
      },
      deleteEntry: (entryId) => {
        const userId = useAuthStore.getState().session?.id;
        if (!userId) return;
        set({
          entriesByUser: {
            ...get().entriesByUser,
            [userId]: (get().entriesByUser[userId] ?? []).filter(
              (entry) => entry.id !== entryId,
            ),
          },
        });
      },
    }),
    {
      name: 'cooknote-journal',
      storage: createJSONStorage(() => mmkvStorage),
      partialize: (state) => ({ entriesByUser: state.entriesByUser }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);

export function selectAverageJournalRating(entries: JournalEntry[]): number {
  if (entries.length === 0) return 0;
  return entries.reduce((sum, entry) => sum + entry.rating, 0) / entries.length;
}
