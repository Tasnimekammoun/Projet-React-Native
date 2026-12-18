import type { Recipe } from '@/types';

export interface RecipeFormErrors {
  title?: string;
  ingredients?: string;
  ingredientQuantities?: Array<string | null>;
  steps?: string;
}

export function validateName(name: string): string | null {
  return name.trim().length > 0 ? null : 'Le nom est obligatoire.';
}

export function validateEmail(email: string): string | null {
  const normalizedEmail = email.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  return emailPattern.test(normalizedEmail)
    ? null
    : 'Veuillez saisir une adresse e-mail valide.';
}

export function validatePassword(password: string): string | null {
  return password.length >= 8
    ? null
    : 'Le mot de passe doit contenir au moins 8 caractères.';
}

export function validatePasswordConfirmation(
  password: string,
  confirmation: string,
): string | null {
  return password === confirmation
    ? null
    : 'Les mots de passe ne correspondent pas.';
}

export function validatePositiveNumber(value: number | string): string | null {
  if (typeof value === 'string' && value.trim().length === 0) {
    return 'Veuillez saisir un nombre supérieur à zéro.';
  }

  const numericValue = typeof value === 'number' ? value : Number(value);

  return Number.isFinite(numericValue) && numericValue > 0
    ? null
    : 'Veuillez saisir un nombre supérieur à zéro.';
}

export function validateRecipeForm(
  form: Omit<Recipe, 'id'>,
): RecipeFormErrors {
  const errors: RecipeFormErrors = {};

  if (form.title.trim().length === 0) {
    errors.title = 'Le titre de la recette est obligatoire.';
  }

  if (form.ingredients.length === 0) {
    errors.ingredients = 'Ajoutez au moins un ingrédient.';
  } else {
    const quantityErrors = form.ingredients.map((ingredient) =>
      validatePositiveNumber(ingredient.quantity),
    );

    if (quantityErrors.some((error) => error !== null)) {
      errors.ingredientQuantities = quantityErrors;
    }
  }

  if (!form.steps.some((step) => step.trim().length > 0)) {
    errors.steps = 'Ajoutez au moins une étape de préparation.';
  }

  return errors;
}
