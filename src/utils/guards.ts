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
    typeof value.quantity === 'number' &&
    Number.isFinite(value.quantity) &&
    value.quantity > 0 &&
    typeof value.unit === 'string'
  );
}

export function isRecipe(value: unknown): value is Recipe {
  if (!isRecord(value)) return false;
  if (typeof value.id !== 'string' || typeof value.title !== 'string') {
    return false;
  }
  if (
    typeof value.category !== 'string' ||
    !categories.includes(value.category as Category)
  ) {
    return false;
  }
  if (
    typeof value.difficulty !== 'string' ||
    !difficulties.includes(value.difficulty as Difficulty)
  ) {
    return false;
  }
  if (
    typeof value.durationMin !== 'number' ||
    !Number.isFinite(value.durationMin) ||
    typeof value.servings !== 'number' ||
    !Number.isFinite(value.servings) ||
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
    value.steps.every((step) => typeof step === 'string')
  );
}
