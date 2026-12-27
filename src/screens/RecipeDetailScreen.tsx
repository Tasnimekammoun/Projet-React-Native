import { useEffect, useState } from 'react';
import { Alert, Image, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Badge, Button, Text } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import type { RootStackParamList } from '@/navigation/types';
import { recipeRepository } from '@/repositories/recipeRepository';
import { useFavoritesStore } from '@/store/favoritesStore';
import { useShoppingStore } from '@/store/shoppingStore';
import { useRecipesStore } from '@/store/recipesStore';
import { useAuthStore } from '@/store/authStore';
import { useTheme } from '@/theme/ThemeContext';
import type { Recipe } from '@/types';
import { formatQuantity, scaleQuantity } from '@/utils/scaleQuantity';

type Props = NativeStackScreenProps<RootStackParamList, 'RecipeDetail'>;

export function RecipeDetailScreen({ route }: Props): React.JSX.Element {
  const { theme } = useTheme();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [servings, setServings] = useState(2);
  const userId = useAuthStore((state) => state.session?.id);
  const personal = useRecipesStore((state) =>
    userId ? state.personalByUser[userId] ?? [] : [],
  );
  const favorite = useFavoritesStore((state) =>
    userId
      ? (state.favoritesByUser[userId] ?? []).includes(route.params.recipeId)
      : false,
  );
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);
  const addFromRecipe = useShoppingStore((state) => state.addFromRecipe);

  useEffect(() => {
    let active = true;
    const personalRecipe = personal.find((item) => item.id === route.params.recipeId);
    if (personalRecipe) {
      setRecipe(personalRecipe);
      setServings(personalRecipe.servings);
      return () => {
        active = false;
      };
    }
    recipeRepository
      .getById(route.params.recipeId)
      .then((item) => {
        if (active) {
          setRecipe(item);
          setServings(item.servings);
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Impossible de charger la recette.',
          );
        }
      });
    return () => {
      active = false;
    };
  }, [personal, route.params.recipeId]);

  if (error) {
    return (
      <AppLayout padded>
        <Text variant="title">Erreur</Text>
        <Text variant="body" color="error">{error}</Text>
      </AppLayout>
    );
  }
  if (!recipe) {
    return (
      <AppLayout padded>
        <Text variant="body">Chargement...</Text>
      </AppLayout>
    );
  }

  return (
    <AppLayout padded={false} scrollable>
      {recipe.image ? (
        <Image source={{ uri: recipe.image }} style={styles.image} />
      ) : null}
      <View style={{ padding: theme.spacing.md }}>
        <Text variant="title">{recipe.title}</Text>
        <View style={styles.row}>
          <Badge label={recipe.category} />
          <Badge label={recipe.difficulty} />
          <Text variant="caption">{recipe.durationMin} min</Text>
        </View>
        <View style={[styles.row, { marginTop: theme.spacing.md }]}>
          <Button
            title="-"
            size="sm"
            variant="secondary"
            onPress={() => setServings((value) => Math.max(1, value - 1))}
          />
          <Text variant="body">{servings} personnes</Text>
          <Button
            title="+"
            size="sm"
            variant="secondary"
            onPress={() => setServings((value) => Math.min(8, value + 1))}
          />
        </View>
        <Text variant="subtitle" style={{ marginTop: theme.spacing.md }}>
          Ingredients
        </Text>
        {recipe.ingredients.map((ingredient) => (
          <Text key={ingredient.name} variant="body">
            {ingredient.name}: {formatQuantity(
              scaleQuantity(ingredient.quantity, recipe.servings, servings),
            )} {ingredient.unit}
          </Text>
        ))}
        <Text variant="subtitle" style={{ marginTop: theme.spacing.md }}>
          Etapes
        </Text>
        {recipe.steps.map((step, index) => (
          <Text key={`${index}-${step}`} variant="body">
            {index + 1}. {step}
          </Text>
        ))}
        <Button
          title={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          variant="secondary"
          onPress={() => toggleFavorite(recipe.id)}
          style={{ marginTop: theme.spacing.lg }}
        />
        <Button
          title="Ajouter a ma liste de courses"
          onPress={() => {
            addFromRecipe(recipe, servings);
            Alert.alert('Courses', 'Ingredients ajoutes a la liste.');
          }}
          style={{ marginTop: theme.spacing.sm }}
        />
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  image: {
    width: '100%',
    height: 220,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
});
