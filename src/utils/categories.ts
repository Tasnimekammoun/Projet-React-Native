import type { Category, Difficulty } from '@/types';

export interface CategoryMeta {
  id: Category;
  label: string;
  emoji: string;
  description: string;
}

export const CATEGORIES: readonly CategoryMeta[] = [
  {
    id: 'entree',
    label: 'Entrées',
    emoji: '🥗',
    description: 'Salades, soupes & bouchées',
  },
  {
    id: 'plat',
    label: 'Plats',
    emoji: '🍝',
    description: 'Rapides & petit budget',
  },
  {
    id: 'dessert',
    label: 'Desserts',
    emoji: '🍰',
    description: 'Douceurs maison',
  },
  {
    id: 'petit-dejeuner',
    label: 'Petit-déj',
    emoji: '🥞',
    description: 'Bien démarrer la journée',
  },
  {
    id: 'snack',
    label: 'Snacks',
    emoji: '🥪',
    description: 'Encas à emporter',
  },
] as const;

export const CATEGORY_LABELS: Record<Category, string> = {
  entree: 'Entrée',
  plat: 'Plat',
  dessert: 'Dessert',
  'petit-dejeuner': 'Petit-déjeuner',
  snack: 'Snack',
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  facile: 'Facile',
  moyen: 'Moyen',
  difficile: 'Difficile',
};

export const DURATION_FILTERS: ReadonlyArray<{
  label: string;
  value: number | null;
}> = [
  { label: 'Toutes durées', value: null },
  { label: '≤ 15 min', value: 15 },
  { label: '≤ 30 min', value: 30 },
  { label: '≤ 45 min', value: 45 },
];
