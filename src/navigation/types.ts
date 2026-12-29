import type { Category } from '@/types';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type DiscoverStackParamList = {
  DiscoverHome: undefined;
  Category: { category: Category; title: string };
  RecipeDetail: { recipeId: string };
  RecipeForm: { recipeId?: string };
};

export type MyRecipesStackParamList = {
  MyRecipesHome: undefined;
  RecipeForm: { recipeId?: string };
  RecipeDetail: { recipeId: string };
};

export type JournalStackParamList = {
  Journal: undefined;
  NewEntry: { recipeId?: string };
  EntryDetail: { entryId: string };
};

export type MainTabParamList = {
  DiscoverTab: undefined;
  MyRecipesTab: undefined;
  ShoppingList: undefined;
  Journal: undefined;
};

export type RootStackParamList = {
  Auth: undefined;
  MainTabs: undefined;
  Profile: undefined;
  RecipeDetail: { recipeId: string };
  RecipeForm: { recipeId?: string };
  JournalEntryForm: { recipeId?: string; entryId?: string };
  JournalEntryDetail: { entryId: string };
  CameraCapture: { returnTo: 'RecipeForm' | 'JournalEntryForm' | 'RecipeDetail' };
  DesignSystemTest: undefined;
};
