import { isCategory, isDifficulty, isRecipe } from '@/utils/guards';

const validRecipe = {
  id: 'r-test-1',
  title: 'Pâtes au thon',
  category: 'plat',
  difficulty: 'facile',
  durationMin: 20,
  servings: 2,
  image: 'pates-thon.jpg',
  ingredients: [
    { name: 'Pâtes', quantity: 200, unit: 'g' },
    { name: 'Thon', quantity: 1, unit: 'boîte' },
  ],
  steps: ['Faire cuire les pâtes.', 'Ajouter le thon et mélanger.'],
};

describe('guards', () => {
  it('validates known categories and difficulties', () => {
    expect(isCategory('plat')).toBe(true);
    expect(isCategory('boisson')).toBe(false);
    expect(isDifficulty('facile')).toBe(true);
    expect(isDifficulty('impossible')).toBe(false);
  });

  it('accepts a well-formed recipe object', () => {
    expect(isRecipe(validRecipe)).toBe(true);
  });

  it('rejects null, primitives, and broken recipes', () => {
    expect(isRecipe(null)).toBe(false);
    expect(isRecipe('recipe')).toBe(false);
    expect(isRecipe({ ...validRecipe, id: '   ' })).toBe(false);
    expect(isRecipe({ ...validRecipe, category: 'inconnue' })).toBe(false);
    expect(isRecipe({ ...validRecipe, difficulty: 'extreme' })).toBe(false);
    expect(isRecipe({ ...validRecipe, durationMin: 0 })).toBe(false);
    expect(isRecipe({ ...validRecipe, servings: -1 })).toBe(false);
    expect(isRecipe({ ...validRecipe, ingredients: [] })).toBe(false);
    expect(
      isRecipe({
        ...validRecipe,
        ingredients: [{ name: 'Sel', quantity: 0, unit: 'pincée' }],
      }),
    ).toBe(false);
    expect(isRecipe({ ...validRecipe, steps: ['   '] })).toBe(false);
  });
});
