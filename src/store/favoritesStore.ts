import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { mmkvStorage } from './storage';
import { useAuthStore } from './authStore';

interface FavoritesState {
  favoritesByUser: Record<string, string[]>;
  hasHydrated: boolean;
  toggleFavorite: (recipeId: string) => void;
  isFavorite: (recipeId: string) => boolean;
  setHasHydrated: (hasHydrated: boolean) => void;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      favoritesByUser: {},
      hasHydrated: false,
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
      toggleFavorite: (recipeId) => {
        const userId = useAuthStore.getState().session?.id;
        if (!userId) return;
        const current = get().favoritesByUser[userId] ?? [];
        const next = current.includes(recipeId)
          ? current.filter((id) => id !== recipeId)
          : [...current, recipeId];
        set({
          favoritesByUser: {
            ...get().favoritesByUser,
            [userId]: next,
          },
        });
      },
      isFavorite: (recipeId) => {
        const userId = useAuthStore.getState().session?.id;
        if (!userId) return false;
        return (get().favoritesByUser[userId] ?? []).includes(recipeId);
      },
    }),
    {
      name: 'cooknote-favorites',
      storage: createJSONStorage(() => mmkvStorage),
      partialize: (state) => ({ favoritesByUser: state.favoritesByUser }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
