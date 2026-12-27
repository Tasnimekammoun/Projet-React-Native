import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Recipe } from '@/types';
import { recipeRepository } from '@/repositories/recipeRepository';
import { useAuthStore } from './authStore';
import { mmkvStorage } from './storage';

interface RecipesState {
  catalog: Recipe[];
  personalByUser: Record<string, Recipe[]>;
  status: 'idle' | 'loading' | 'success' | 'error';
  error: string | null;
  hasHydrated: boolean;
  loadRecipes: () => Promise<void>;
  retry: () => Promise<void>;
  addRecipe: (recipe: Omit<Recipe, 'id'>) => Recipe;
  updateRecipe: (recipeId: string, recipe: Omit<Recipe, 'id'>) => void;
  deleteRecipe: (recipeId: string) => void;
  setHasHydrated: (hasHydrated: boolean) => void;
}

export const useRecipesStore = create<RecipesState>()(
  persist(
    (set, get) => ({
      catalog: [],
      personalByUser: {},
      status: 'idle',
      error: null,
      hasHydrated: false,
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
      loadRecipes: async () => {
        set({ status: 'loading', error: null });
        try {
          const catalog = await recipeRepository.getAll();
          set({ catalog, status: 'success' });
        } catch (error) {
          set({
            status: 'error',
            error: error instanceof Error ? error.message : 'Chargement impossible.',
          });
        }
      },
      retry: async () => {
        await get().loadRecipes();
      },
      addRecipe: (recipe) => {
        const userId = useAuthStore.getState().session?.id;
        if (!userId) throw new Error('Utilisateur non connecté.');
        const completeRecipe: Recipe = {
          ...recipe,
          id: `personal-${Date.now()}`,
        };
        set({
          personalByUser: {
            ...get().personalByUser,
            [userId]: [
              completeRecipe,
              ...(get().personalByUser[userId] ?? []),
            ],
          },
        });
        return completeRecipe;
      },
      updateRecipe: (recipeId, recipe) => {
        const userId = useAuthStore.getState().session?.id;
        if (!userId) return;
        set({
          personalByUser: {
            ...get().personalByUser,
            [userId]: (get().personalByUser[userId] ?? []).map((item) =>
              item.id === recipeId ? { ...recipe, id: recipeId } : item,
            ),
          },
        });
      },
      deleteRecipe: (recipeId) => {
        const userId = useAuthStore.getState().session?.id;
        if (!userId) return;
        set({
          personalByUser: {
            ...get().personalByUser,
            [userId]: (get().personalByUser[userId] ?? []).filter(
              (item) => item.id !== recipeId,
            ),
          },
        });
      },
    }),
    {
      name: 'cooknote-personal-recipes',
      storage: createJSONStorage(() => mmkvStorage),
      partialize: (state) => ({ personalByUser: state.personalByUser }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
