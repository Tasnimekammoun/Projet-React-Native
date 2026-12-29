import { useAuthStore } from '@/store/authStore';
import {
  selectFavoriteRecipes,
  selectPersonalRecipes,
  useRecipesStore,
} from '@/store/recipesStore';
import { useSettingsStore } from '@/store/settingsStore';
import { selectShoppingCounts } from '@/store/shoppingStore';
import {
  formatJournalDate,
  selectAverageJournalRating,
  useJournalStore,
} from '@/store/journalStore';
import type { JournalEntry, Recipe, ShoppingItem } from '@/types';

const sampleRecipe: Omit<Recipe, 'id'> = {
  title: 'Riz sauté express',
  category: 'plat',
  difficulty: 'facile',
  durationMin: 15,
  servings: 2,
  image: '',
  ingredients: [
    { name: 'Riz', quantity: 150, unit: 'g' },
    { name: 'Oeuf', quantity: 2, unit: 'pièces' },
  ],
  steps: ['Cuire le riz.', 'Faire sauter avec les oeufs.'],
};

describe('stores & selectors', () => {
  beforeEach(() => {
    useAuthStore.setState({
      session: {
        id: 'u-1',
        name: 'Tasnime',
        email: 'tasnime@cooknote.fr',
        passwordHash: 'hash-1',
      },
      users: [],
      status: 'idle',
      error: null,
    });
    useRecipesStore.setState({
      catalog: [],
      personalByUser: {},
      status: 'idle',
      error: null,
    });
    useSettingsStore.setState({ simulateErrors: false });
  });

  it('toggles simulateErrors setting', () => {
    expect(useSettingsStore.getState().simulateErrors).toBe(false);
    useSettingsStore.getState().toggleSimulateErrors();
    expect(useSettingsStore.getState().simulateErrors).toBe(true);
    useSettingsStore.getState().setSimulateErrors(false);
    expect(useSettingsStore.getState().simulateErrors).toBe(false);
  });

  it('keeps personal recipes isolated per user during CRUD', () => {
    const created = useRecipesStore.getState().addRecipe(sampleRecipe);
    expect(
      selectPersonalRecipes(useRecipesStore.getState().personalByUser, 'u-1'),
    ).toHaveLength(1);
    expect(
      selectPersonalRecipes(useRecipesStore.getState().personalByUser, 'u-2'),
    ).toHaveLength(0);

    useRecipesStore
      .getState()
      .updateRecipe(created.id, { ...sampleRecipe, title: 'Riz sauté épicé' });
    expect(
      selectPersonalRecipes(useRecipesStore.getState().personalByUser, 'u-1')[0]
        ?.title,
    ).toBe('Riz sauté épicé');

    const favs = selectFavoriteRecipes(
      [],
      useRecipesStore.getState().personalByUser,
      'u-1',
      [created.id],
    );
    expect(favs).toHaveLength(1);

    useRecipesStore.getState().deleteRecipe(created.id);
    expect(
      selectPersonalRecipes(useRecipesStore.getState().personalByUser, 'u-1'),
    ).toHaveLength(0);
  });

  it('computes derived shopping counts and average journal rating', () => {
    const items: ShoppingItem[] = [
      {
        id: '1',
        recipeId: 'r-001',
        recipeTitle: 'Salade',
        name: 'Tomate',
        quantity: 2,
        unit: 'pièces',
        checked: true,
      },
      {
        id: '2',
        recipeId: 'r-001',
        recipeTitle: 'Salade',
        name: 'Concombre',
        quantity: 1,
        unit: 'pièce',
        checked: false,
      },
    ];
    expect(selectShoppingCounts(items)).toEqual({
      boughtCount: 1,
      totalCount: 2,
    });

    const entries: JournalEntry[] = [
      {
        id: 'j-1',
        recipeId: 'r-001',
        photoUri: '',
        date: '2026-12-29',
        rating: 4,
        comment: 'Bon',
      },
      {
        id: 'j-2',
        recipeId: 'r-002',
        photoUri: '',
        date: '2026-12-29',
        rating: 5,
        comment: 'Excellent',
      },
    ];
    expect(selectAverageJournalRating(entries)).toBe(4.5);
    expect(selectAverageJournalRating([])).toBe(0);
    expect(formatJournalDate('2026-12-29T12:00:00.000Z')).toContain('2026');
    expect(formatJournalDate('not-a-date')).toBe('not-a-date');
  });

  it('stores and deletes journal entries per user and tracks scanned recipe id', () => {
    useJournalStore.setState({
      entriesByUser: {},
      pendingScannedRecipeId: null,
    });
    useJournalStore.getState().setPendingScannedRecipeId('r-005');
    expect(useJournalStore.getState().pendingScannedRecipeId).toBe('r-005');
    useJournalStore.getState().setPendingScannedRecipeId(null);
    expect(useJournalStore.getState().pendingScannedRecipeId).toBeNull();

    useJournalStore.getState().addEntry({
      recipeId: 'r-005',
      photoUri: '',
      date: '2026-12-29T12:00:00.000Z',
      rating: 4,
      comment: 'Très bon',
    });
    const saved = useJournalStore.getState().entriesByUser['u-1'] ?? [];
    expect(saved).toHaveLength(1);
    expect(useJournalStore.getState().entriesByUser['u-2'] ?? []).toHaveLength(0);

    const entryId = saved[0]?.id;
    expect(entryId).toBeTruthy();
    if (entryId) {
      useJournalStore.getState().deleteEntry(entryId);
    }
    expect(useJournalStore.getState().entriesByUser['u-1'] ?? []).toHaveLength(0);
  });
});
