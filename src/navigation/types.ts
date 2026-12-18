export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Recipes: undefined;
  ShoppingList: undefined;
  Journal: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Auth: undefined;
  MainTabs: undefined;
  RecipeDetail: { recipeId: string };
  RecipeForm: { recipeId?: string };
  JournalEntryForm: { recipeId: string; entryId?: string };
  CameraCapture: { returnTo: 'RecipeForm' | 'JournalEntryForm' };
  DesignSystemTest: undefined;
};
