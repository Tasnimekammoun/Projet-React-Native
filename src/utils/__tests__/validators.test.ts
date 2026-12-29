import type { Recipe } from '@/types';
import {
  validateEmail,
  validateName,
  validatePassword,
  validatePasswordConfirmation,
  validatePositiveNumber,
  validateRecipeForm,
} from '@/utils/validators';

describe('validators', () => {
  it('validates user name', () => {
    expect(validateName('Tasnime')).toBeNull();
    expect(validateName('   ')).not.toBeNull();
  });

  it('validates email format', () => {
    expect(validateEmail('etudiante@cooknote.fr')).toBeNull();
    expect(validateEmail('not-an-email')).not.toBeNull();
  });

  it('validates password length and confirmation', () => {
    expect(validatePassword('12345678')).toBeNull();
    expect(validatePassword('1234')).not.toBeNull();
    expect(validatePasswordConfirmation('12345678', '12345678')).toBeNull();
    expect(validatePasswordConfirmation('12345678', '87654321')).not.toBeNull();
  });

  it('accepts positive numbers and rejects zero, negatives, and empty strings', () => {
    expect(validatePositiveNumber(2)).toBeNull();
    expect(validatePositiveNumber('1.5')).toBeNull();
    expect(validatePositiveNumber(0)).not.toBeNull();
    expect(validatePositiveNumber(-3)).not.toBeNull();
    expect(validatePositiveNumber('  ')).not.toBeNull();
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

  it('returns no errors for a valid recipe form', () => {
    const form: Omit<Recipe, 'id'> = {
      title: 'Omelette rapide',
      category: 'plat',
      difficulty: 'facile',
      durationMin: 10,
      servings: 1,
      image: '',
      ingredients: [{ name: 'Oeufs', quantity: 3, unit: 'pièces' }],
      steps: ['Battre les oeufs et cuire à la poêle.'],
    };

    expect(validateRecipeForm(form)).toEqual({});
  });
});
