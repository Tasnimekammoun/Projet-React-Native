import { useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, Text } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import type { MyRecipesStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/authStore';
import { useRecipesStore } from '@/store/recipesStore';
import { useFavoritesStore } from '@/store/favoritesStore';
import { recipeRepository } from '@/repositories/recipeRepository';
import type { Recipe } from '@/types';

type Props = NativeStackScreenProps<MyRecipesStackParamList, 'MyRecipes'>;

export function MyRecipesScreen({ navigation }: Props): React.JSX.Element {
  const userId = useAuthStore((state) => state.session?.id);
  const recipes = useRecipesStore((state) =>
    userId ? state.personalByUser[userId] ?? [] : [],
  );
  const favoriteIds = useFavoritesStore((state) =>
    userId ? state.favoritesByUser[userId] ?? [] : [],
  );
  const deleteRecipe = useRecipesStore((state) => state.deleteRecipe);
  const [segment, setSegment] = useState<'favorites' | 'created'>('favorites');
  const [catalog, setCatalog] = useState<Recipe[]>([]);
  useEffect(() => {
    recipeRepository.getAll().then(setCatalog).catch(() => setCatalog([]));
  }, []);
  const favoriteRecipes = useMemo(
    () => catalog.filter((recipe) => favoriteIds.includes(recipe.id)),
    [catalog, favoriteIds],
  );
  const displayed = segment === 'favorites' ? favoriteRecipes : recipes;
  return (
    <AppLayout scrollable padded>
      <Text variant="title">Mes recettes</Text>
      <Button
        title="Favoris"
        variant={segment === 'favorites' ? 'primary' : 'secondary'}
        onPress={() => setSegment('favorites')}
        style={{ marginTop: 16 }}
      />
      <Button
        title="Creees par moi"
        variant={segment === 'created' ? 'primary' : 'secondary'}
        onPress={() => setSegment('created')}
        style={{ marginTop: 8 }}
      />
      <Button
        title="Nouvelle recette"
        onPress={() =>
          navigation.getParent()?.getParent()?.navigate('RecipeForm', {})
        }
        style={{ marginTop: 16 }}
      />
      {displayed.length === 0 ? (
        <Text variant="body" style={{ marginTop: 16 }}>
          Aucune recette personnelle.
        </Text>
      ) : (
        displayed.map((recipe) => (
          <Button
            key={recipe.id}
            title={recipe.title}
            variant="secondary"
            onPress={() =>
              navigation.navigate('RecipeDetail', { recipeId: recipe.id })
            }
            style={{ marginTop: 8 }}
          />
        ))
      )}
      {segment === 'created' ? (
        recipes.map((recipe) => (
          <Button
            key={`delete-${recipe.id}`}
            title={`Supprimer ${recipe.title}`}
            variant="danger"
            size="sm"
            onPress={() =>
              Alert.alert('Supprimer', 'Supprimer cette recette ?', [
                { text: 'Annuler', style: 'cancel' },
                {
                  text: 'Supprimer',
                  style: 'destructive',
                  onPress: () => deleteRecipe(recipe.id),
                },
              ])
            }
          />
        ))
      ) : null}
    </AppLayout>
  );
}
