import type { Recipe } from '@/types';
import {
  validatePositiveNumber,
  validateRecipeForm,
} from '@/utils/validators';

describe('validators', () => {
  it('accepts positive numbers and rejects zero', () => {
    expect(validatePositiveNumber(2)).toBeNull();
    expect(validatePositiveNumber(0)).not.toBeNull();
  });

  it('returns typed recipe form errors for missing required values', () => {
    const form: Omit<Recipe, 'id'> = {
      title: ' ',
      category: 'plat',
      difficulty: 'facile',
      durationMin: 20,
      servings: 2,
      image: 'recette.jpg',
      ingredients: [{ name: 'Pâtes', quantity: 0, unit: 'g' }],
      steps: [' '],
    };

    expect(validateRecipeForm(form)).toEqual({
      title: 'Le titre de la recette est obligatoire.',
      ingredientQuantities: [
        'Veuillez saisir un nombre supérieur à zéro.',
      ],
      steps: 'Ajoutez au moins une étape de préparation.',
    });
  });
});
