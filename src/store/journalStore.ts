import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { JournalEntry } from '@/types';
import { useAuthStore } from './authStore';
import { mmkvStorage } from './storage';

interface JournalState {
  entriesByUser: Record<string, JournalEntry[]>;
  pendingScannedRecipeId: string | null;
  hasHydrated: boolean;
}

interface JournalActions {
  addEntry: (entry: Omit<JournalEntry, 'id'>) => void;
  deleteEntry: (entryId: string) => void;
  setPendingScannedRecipeId: (recipeId: string | null) => void;
  setHasHydrated: (hasHydrated: boolean) => void;
}

export type JournalStore = JournalState & JournalActions;

export const useJournalStore = create<JournalStore>()(
  persist(
    (set, get) => ({
      entriesByUser: {},
      pendingScannedRecipeId: null,
      hasHydrated: false,
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
      setPendingScannedRecipeId: (recipeId) =>
        set({ pendingScannedRecipeId: recipeId }),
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
            [userId]: [completeEntry, ...(get().entriesByUser[userId] ?? [])],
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

export function formatJournalDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return parsed.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
