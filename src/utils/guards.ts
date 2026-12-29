import type {
  Category,
  Difficulty,
  Ingredient,
  Recipe,
} from '@/types';

const categories: readonly Category[] = [
  'entree',
  'plat',
  'dessert',
  'petit-dejeuner',
  'snack',
];

const difficulties: readonly Difficulty[] = [
  'facile',
  'moyen',
  'difficile',
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isIngredient(value: unknown): value is Ingredient {
  return (
    isRecord(value) &&
    typeof value.name === 'string' &&
    value.name.trim().length > 0 &&
    typeof value.quantity === 'number' &&
    Number.isFinite(value.quantity) &&
    value.quantity > 0 &&
    typeof value.unit === 'string'
  );
}

export function isCategory(value: unknown): value is Category {
  return typeof value === 'string' && categories.includes(value as Category);
}

export function isDifficulty(value: unknown): value is Difficulty {
  return (
    typeof value === 'string' && difficulties.includes(value as Difficulty)
  );
}

export function isRecipe(value: unknown): value is Recipe {
  if (!isRecord(value)) {
    return false;
  }

  if (
    typeof value.id !== 'string' ||
    value.id.trim().length === 0 ||
    typeof value.title !== 'string' ||
    value.title.trim().length === 0
  ) {
    return false;
  }

  if (!isCategory(value.category) || !isDifficulty(value.difficulty)) {
    return false;
  }

  if (
    typeof value.durationMin !== 'number' ||
    !Number.isFinite(value.durationMin) ||
    value.durationMin <= 0 ||
    typeof value.servings !== 'number' ||
    !Number.isFinite(value.servings) ||
    value.servings <= 0 ||
    typeof value.image !== 'string'
  ) {
    return false;
  }

  return (
    Array.isArray(value.ingredients) &&
    value.ingredients.length > 0 &&
    value.ingredients.every(isIngredient) &&
    Array.isArray(value.steps) &&
    value.steps.length > 0 &&
    value.steps.every(
      (step) => typeof step === 'string' && step.trim().length > 0,
    )
  );
}
