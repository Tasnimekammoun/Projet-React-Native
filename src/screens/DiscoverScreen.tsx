import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, Input, Text } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import type { DiscoverStackParamList } from '@/navigation/types';
import type { Category } from '@/types';
import { recipeRepository } from '@/repositories/recipeRepository';
import type { Recipe } from '@/types';
import { RecipeList } from '@/components/organisms';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'Discover'>;
const categories: Category[] = ['entree', 'plat', 'dessert', 'petit-dejeuner', 'snack'];

export function DiscoverScreen({ navigation }: Props): React.JSX.Element {
  const [query, setQuery] = useState('');
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [difficulty, setDifficulty] = useState<'facile' | 'moyen' | 'difficile' | ''>('');
  const [maxDuration, setMaxDuration] = useState(90);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setRecipes(await recipeRepository.getAll());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Chargement impossible.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 400);
    return () => clearTimeout(timer);
  }, [query]);

  const filtered = useMemo(
    () =>
      recipes.filter((recipe) => {
        const search = debouncedQuery.trim().toLowerCase();
        const matchesSearch =
          !search ||
          recipe.title.toLowerCase().includes(search) ||
          recipe.ingredients.some((ingredient) =>
            ingredient.name.toLowerCase().includes(search),
          );
        return (
          matchesSearch &&
          (!difficulty || recipe.difficulty === difficulty) &&
          recipe.durationMin <= maxDuration
        );
      }),
    [recipes, debouncedQuery, difficulty, maxDuration],
  );
  return (
    <AppLayout scrollable padded>
      <Text variant="title">Decouvrir</Text>
      <Input
        label="Recherche"
        value={query}
        onChangeText={setQuery}
        placeholder="Titre ou ingredient"
      />
      <View style={{ gap: 6, marginTop: 8 }}>
        {(['', 'facile', 'moyen', 'difficile'] as const).map((value) => (
          <Button
            key={value || 'all'}
            title={value || 'Toutes difficultes'}
            size="sm"
            variant={difficulty === value ? 'primary' : 'secondary'}
            onPress={() => setDifficulty(value)}
          />
        ))}
        <Button
          title={`Duree max: ${maxDuration} min`}
          size="sm"
          variant="secondary"
          onPress={() => setMaxDuration((value) => (value >= 120 ? 30 : value + 30))}
        />
      </View>
      <Text variant="subtitle" style={{ marginTop: 16 }}>
        Categories
      </Text>
      <View style={{ gap: 8, marginTop: 8 }}>
        {categories.map((category) => (
          <Button
            key={category}
            title={category}
            variant="secondary"
            onPress={() => navigation.navigate('Category', { category })}
          />
        ))}
      </View>
      <Text variant="subtitle" style={{ marginTop: 16 }}>
        Resultats
      </Text>
      <RecipeList
        recipes={filtered}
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
