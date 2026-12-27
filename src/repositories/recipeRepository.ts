import type { Category, Recipe } from '@/types';
import { matchesRecipeSearch } from '@/utils/searchRecipes';
import rawRecipes from '../../assets/data/recipes.json';
import { isRecipe } from '@/utils/guards';

export class RecipeNotFoundError extends Error {
  public readonly recipeId: string;

  constructor(recipeId: string) {
    super(`Recette introuvable : ${recipeId}`);
    this.name = 'RecipeNotFoundError';
    this.recipeId = recipeId;
  }
}

const catalog: Recipe[] = Array.isArray(rawRecipes)
  ? rawRecipes.filter(isRecipe)
  : [];

function simulateDelay(ms = 350): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export const recipeRepository = {
  async getAll(): Promise<Recipe[]> {
    await simulateDelay();
    return [...catalog];
  },

  async getById(id: string): Promise<Recipe> {
    await simulateDelay();
    const found = catalog.find((recipe) => recipe.id === id);
    if (!found) {
      throw new RecipeNotFoundError(id);
    }
    return found;
  },

  async getByCategory(category: Category): Promise<Recipe[]> {
    await simulateDelay();
    return catalog.filter((recipe) => recipe.category === category);
  },

  async search(text: string): Promise<Recipe[]> {
    await simulateDelay(300);
    return catalog.filter((recipe) => matchesRecipeSearch(recipe, text));
  },

  async getRandom(): Promise<Recipe> {
    await simulateDelay();
    const randomIndex = Math.floor(Math.random() * catalog.length);
    const recipe = catalog[randomIndex];
    if (!recipe) {
      throw new RecipeNotFoundError('random');
    }
    return recipe;
  },
};
