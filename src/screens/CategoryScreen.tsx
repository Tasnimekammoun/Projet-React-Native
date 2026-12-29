import { useCallback, useEffect, useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RecipeList } from '@/components/organisms';
import { AppLayout } from '@/components/templates';
import type { DiscoverStackParamList } from '@/navigation/types';
import { useRecipesStore } from '@/store/recipesStore';
import type { Recipe } from '@/types';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'Category'>;

export function CategoryScreen({
  navigation,
  route,
}: Props): React.JSX.Element {
  const { category, title } = route.params;
  const getRecipesByCategory = useRecipesStore(
    (state) => state.getRecipesByCategory,
  );
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCategory = useCallback(
    async (isActive: () => boolean = () => true) => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await getRecipesByCategory(category);
        if (isActive()) {
          setRecipes(data);
        }
      } catch (err) {
        if (isActive()) {
          setError(
            err instanceof Error
              ? err.message
              : `Impossible de charger les recettes (${title}).`,
          );
        }
      } finally {
        if (isActive()) {
          setIsLoading(false);
        }
      }
    },
    [category, getRecipesByCategory, title],
  );

  useEffect(() => {
    navigation.setOptions({ title });
  }, [navigation, title]);

  useEffect(() => {
    let mounted = true;
    loadCategory(() => mounted);
    return () => {
      mounted = false;
    };
  }, [loadCategory]);

  const handleOpenRecipe = useCallback(
    (recipe: Recipe) => {
      navigation.navigate('RecipeDetail', { recipeId: recipe.id });
    },
    [navigation],
  );

  return (
    <AppLayout padded={false}>
      <RecipeList
        recipes={recipes}
        isLoading={isLoading}
        error={error}
        onRetry={() => loadCategory()}
        onRecipePress={handleOpenRecipe}
        emptyMessage={`Aucune recette dans la catégorie « ${title} » pour le moment.`}
      />
    </AppLayout>
  );
}
