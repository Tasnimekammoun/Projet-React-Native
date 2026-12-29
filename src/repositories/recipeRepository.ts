import type { Category, Recipe } from '@/types';
import { useSettingsStore } from '@/store/settingsStore';
import { isRecipe } from '@/utils/guards';
import { matchesRecipeSearch } from '@/utils/searchRecipes';
import rawRecipes from '../../assets/data/recipes.json';

export class RecipeNotFoundError extends Error {
  public readonly recipeId: string;

  constructor(recipeId: string) {
    super(`Recette introuvable : ${recipeId}`);
    this.name = 'RecipeNotFoundError';
    this.recipeId = recipeId;
  }
}

export class SimulatedNetworkError extends Error {
  constructor() {
    super('Erreur simulée (1 requête sur 3). Veuillez réessayer.');
    this.name = 'SimulatedNetworkError';
  }
}

const catalog: Recipe[] = Array.isArray(rawRecipes)
  ? rawRecipes.filter(isRecipe)
  : [];

let requestCount = 0;

const MIN_DELAY_MS = 300;
const MAX_DELAY_MS = 800;

function getRandomDelay(): number {
  return (
    MIN_DELAY_MS + Math.floor(Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS + 1))
  );
}

function simulateDelay(ms = getRandomDelay()): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function simulateRequest(): Promise<void> {
  await simulateDelay();
  const shouldSimulateErrors = useSettingsStore.getState().simulateErrors;
  if (!shouldSimulateErrors) {
    return;
  }

  requestCount += 1;
  if (requestCount % 3 === 0) {
    throw new SimulatedNetworkError();
  }
}

export function resetSimulatedErrorCounter(): void {
  requestCount = 0;
}

export const recipeRepository = {
  async getAll(): Promise<Recipe[]> {
    await simulateRequest();
    return [...catalog];
  },

  async getById(id: string): Promise<Recipe> {
    await simulateRequest();
    const found = catalog.find((recipe) => recipe.id === id);
    if (!found) {
      throw new RecipeNotFoundError(id);
    }
    return found;
  },

  async getByCategory(category: Category): Promise<Recipe[]> {
    await simulateRequest();
    return catalog.filter((recipe) => recipe.category === category);
  },

  async search(text: string): Promise<Recipe[]> {
    await simulateRequest();
    return catalog.filter((recipe) => matchesRecipeSearch(recipe, text));
  },

  async getRandom(): Promise<Recipe> {
    await simulateRequest();
    const randomIndex = Math.floor(Math.random() * catalog.length);
    const recipe = catalog[randomIndex];
    if (!recipe) {
      throw new RecipeNotFoundError('random');
    }
    return recipe;
  },
};
