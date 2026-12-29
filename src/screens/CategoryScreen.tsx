import { useEffect, useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Text } from '@/components/atoms';
import { RecipeList } from '@/components/organisms';
import { AppLayout } from '@/components/templates';
import type { DiscoverStackParamList } from '@/navigation/types';
import { recipeRepository } from '@/repositories/recipeRepository';
import type { Recipe } from '@/types';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'Category'>;

export function CategoryScreen({ navigation, route }: Props): React.JSX.Element {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setRecipes(await recipeRepository.getByCategory(route.params.category));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Chargement impossible.');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, [route.params.category]);
  return (
    <AppLayout padded={false}>
      <Text variant="title" style={{ padding: 16 }}>
        {route.params.category}
      </Text>
      <RecipeList
        recipes={recipes}
        isLoading={loading}
        error={error}
        onRetry={load}
        onRecipePress={(recipe) =>
          navigation.navigate('RecipeDetail', { recipeId: recipe.id })
        }
      />
    </AppLayout>
  );
}
