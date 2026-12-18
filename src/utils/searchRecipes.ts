import type { Recipe } from '@/types';

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function matchesRecipeSearch(recipe: Recipe, query: string): boolean {
  const normalizedQuery = normalizeText(query);
  if (!normalizedQuery) {
    return true;
  }

  const terms = normalizedQuery.split(/\s+/).filter(Boolean);
  const searchableContent = normalizeText(
    [
      recipe.title,
      recipe.category,
      recipe.difficulty,
      ...recipe.ingredients.map((ingredient) => ingredient.name),
    ].join(' '),
  );

  return terms.every((term) => searchableContent.includes(term));
}
