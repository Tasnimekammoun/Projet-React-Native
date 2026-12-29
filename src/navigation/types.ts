export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Recipes: undefined;
  MyRecipes: undefined;
  ShoppingList: undefined;
  Journal: undefined;
};

export type DiscoverStackParamList = {
  Discover: undefined;
  Category: { category: Category };
  RecipeDetail: { recipeId: string };
};

export type MyRecipesStackParamList = {
  MyRecipes: undefined;
  RecipeDetail: { recipeId: string };
};

export type JournalStackParamList = {
  Journal: undefined;
  NewEntry: { recipeId: string };
  EntryDetail: { entryId: string };
};

export type RootStackParamList = {
  Auth: undefined;
  MainTabs: undefined;
  RecipeDetail: { recipeId: string };
  RecipeForm: { recipeId?: string };
  JournalEntryForm: { recipeId: string; entryId?: string };
  CameraCapture: { returnTo: 'RecipeForm' | 'JournalEntryForm' };
  DesignSystemTest: undefined;
  JournalEntryDetail: { entryId: string };
  Profile: undefined;
};
import type { Category } from '@/types';

