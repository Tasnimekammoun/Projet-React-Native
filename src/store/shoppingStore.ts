import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Recipe, ShoppingItem } from '@/types';
import { useAuthStore } from './authStore';
import { mmkvStorage } from './storage';

interface ShoppingState {
  itemsByUser: Record<string, ShoppingItem[]>;
  hasHydrated: boolean;
  addFromRecipe: (recipe: Recipe, servings: number) => void;
  toggleItem: (itemId: string) => void;
  removeChecked: () => void;
  clearAll: () => void;
  setHasHydrated: (hasHydrated: boolean) => void;
}

export const useShoppingStore = create<ShoppingState>()(
  persist(
    (set, get) => ({
      itemsByUser: {},
      hasHydrated: false,
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
      addFromRecipe: (recipe, servings) => {
        const userId = useAuthStore.getState().session?.id;
        if (!userId) return;
        const factor = servings / recipe.servings;
        const additions = recipe.ingredients.map((ingredient, index) => ({
          id: `${recipe.id}-${index}-${Date.now()}`,
          recipeId: recipe.id,
          recipeTitle: recipe.title,
          name: ingredient.name,
          quantity: Number((ingredient.quantity * factor).toFixed(2)),
          unit: ingredient.unit,
          checked: false,
        }));
        set({
          itemsByUser: {
            ...get().itemsByUser,
            [userId]: [...(get().itemsByUser[userId] ?? []), ...additions],
          },
        });
      },
      toggleItem: (itemId) => {
        const userId = useAuthStore.getState().session?.id;
        if (!userId) return;
        const items = get().itemsByUser[userId] ?? [];
        set({
          itemsByUser: {
            ...get().itemsByUser,
            [userId]: items.map((item) =>
              item.id === itemId ? { ...item, checked: !item.checked } : item,
            ),
          },
        });
      },
      removeChecked: () => {
        const userId = useAuthStore.getState().session?.id;
        if (!userId) return;
        set({
          itemsByUser: {
            ...get().itemsByUser,
            [userId]: (get().itemsByUser[userId] ?? []).filter(
              (item) => !item.checked,
            ),
          },
        });
      },
      clearAll: () => {
        const userId = useAuthStore.getState().session?.id;
        if (!userId) return;
        set({
          itemsByUser: {
            ...get().itemsByUser,
            [userId]: [],
          },
        });
      },
    }),
    {
      name: 'cooknote-shopping',
      storage: createJSONStorage(() => mmkvStorage),
      partialize: (state) => ({ itemsByUser: state.itemsByUser }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);

export interface ShoppingCounts {
  boughtCount: number;
  totalCount: number;
}

export function selectShoppingCounts(items: ShoppingItem[]): ShoppingCounts {
  const boughtCount = items.reduce(
    (count, item) => (item.checked ? count + 1 : count),
    0,
  );
  return {
    boughtCount,
    totalCount: items.length,
  };
}

