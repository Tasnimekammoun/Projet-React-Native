import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Category, Recipe } from '@/types';
import { recipeRepository } from '@/repositories/recipeRepository';
import { useAuthStore } from './authStore';
import { mmkvStorage } from './storage';

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error';

interface RecipesState {
  catalog: Recipe[];
  personalByUser: Record<string, Recipe[]>;
  status: AsyncStatus;
  error: string | null;
  hasHydrated: boolean;
}

interface RecipesActions {
  loadRecipes: () => Promise<void>;
  retry: () => Promise<void>;
  getRecipeById: (recipeId: string) => Promise<Recipe>;
  getRecipesByCategory: (category: Category) => Promise<Recipe[]>;
  searchCatalog: (query: string) => Promise<Recipe[]>;
  getRandomRecipe: () => Promise<Recipe>;
  addRecipe: (recipe: Omit<Recipe, 'id'>) => Recipe;
  updateRecipe: (recipeId: string, recipe: Omit<Recipe, 'id'>) => void;
  deleteRecipe: (recipeId: string) => void;
  setHasHydrated: (hasHydrated: boolean) => void;
}

export type RecipesStore = RecipesState & RecipesActions;

export const useRecipesStore = create<RecipesStore>()(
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
          set({ catalog, status: 'success', error: null });
        } catch (error) {
          set({
            status: 'error',
            error:
              error instanceof Error ? error.message : 'Chargement impossible.',
          });
        }
      },
      retry: async () => {
        await get().loadRecipes();
      },
      getRecipeById: async (recipeId) => {
        const userId = useAuthStore.getState().session?.id;
        if (userId) {
          const personal = (get().personalByUser[userId] ?? []).find(
            (item) => item.id === recipeId,
          );
          if (personal) {
            return personal;
          }
        }
        return recipeRepository.getById(recipeId);
      },
      getRecipesByCategory: async (category) => {
        const catalogRecipes = await recipeRepository.getByCategory(category);
        const userId = useAuthStore.getState().session?.id;
        const personalRecipes = userId
          ? (get().personalByUser[userId] ?? []).filter(
              (recipe) => recipe.category === category,
            )
          : [];
        return [...personalRecipes, ...catalogRecipes];
      },
      searchCatalog: async (query) => {
        return recipeRepository.search(query);
      },
      getRandomRecipe: async () => {
        return recipeRepository.getRandom();
      },
      addRecipe: (recipe) => {
        const userId = useAuthStore.getState().session?.id;
        if (!userId) {
          throw new Error('Utilisateur non connecté.');
        }
        const completeRecipe: Recipe = {
          ...recipe,
          id: `personal-${Date.now()}`,
        };
        set({
          personalByUser: {
            ...get().personalByUser,
            [userId]: [completeRecipe, ...(get().personalByUser[userId] ?? [])],
          },
        });
        return completeRecipe;
      },
      updateRecipe: (recipeId, recipe) => {
        const userId = useAuthStore.getState().session?.id;
        if (!userId) {
          return;
        }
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
        if (!userId) {
          return;
        }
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

export function selectPersonalRecipes(
  personalByUser: Record<string, Recipe[]>,
  userId: string | undefined,
): Recipe[] {
  return userId ? (personalByUser[userId] ?? []) : [];
}

export function selectAllRecipes(
  catalog: Recipe[],
  personalByUser: Record<string, Recipe[]>,
  userId: string | undefined,
): Recipe[] {
  return [...selectPersonalRecipes(personalByUser, userId), ...catalog];
}

export function selectFavoriteRecipes(
  catalog: Recipe[],
  personalByUser: Record<string, Recipe[]>,
  userId: string | undefined,
  favoriteIds: string[],
): Recipe[] {
  const all = selectAllRecipes(catalog, personalByUser, userId);
  return all.filter((recipe) => favoriteIds.includes(recipe.id));
}
