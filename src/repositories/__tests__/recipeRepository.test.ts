import {
  RecipeNotFoundError,
  SimulatedNetworkError,
  recipeRepository,
  resetSimulatedErrorCounter,
} from '@/repositories/recipeRepository';
import { useSettingsStore } from '@/store/settingsStore';

describe('recipeRepository', () => {
  beforeEach(() => {
    useSettingsStore.setState({ simulateErrors: false });
    resetSimulatedErrorCounter();
  });

  it('returns a validated catalog of at least 20 recipes', async () => {
    const recipes = await recipeRepository.getAll();
    expect(recipes.length).toBeGreaterThanOrEqual(20);
  });

  it('finds an existing recipe by id and throws RecipeNotFoundError otherwise', async () => {
    const recipe = await recipeRepository.getById('r-001');
    expect(recipe.id).toBe('r-001');

    await expect(recipeRepository.getById('missing-id')).rejects.toThrow(
      RecipeNotFoundError,
    );
  });

  it('filters recipes by category', async () => {
    const plats = await recipeRepository.getByCategory('plat');
    expect(plats.length).toBeGreaterThan(0);
    expect(plats.every((recipe) => recipe.category === 'plat')).toBe(true);
  });

  it('searches recipes by title and ingredient', async () => {
    const results = await recipeRepository.search('poulet');
    expect(results.length).toBeGreaterThan(0);
  });

  it('returns a random recipe', async () => {
    const recipe = await recipeRepository.getRandom();
    expect(recipe.id).toBeTruthy();
  });

  it('fails every 3rd request when simulateErrors is enabled', async () => {
    useSettingsStore.setState({ simulateErrors: true });

    await expect(recipeRepository.getAll()).resolves.toBeDefined();
    await expect(recipeRepository.getAll()).resolves.toBeDefined();
    await expect(recipeRepository.getAll()).rejects.toThrow(
      SimulatedNetworkError,
    );
  });
});
