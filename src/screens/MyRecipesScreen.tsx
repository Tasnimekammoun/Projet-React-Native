import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  View,
  type ListRenderItem,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { Button, Text } from '@/components/atoms';
import { RecipeCard } from '@/components/molecules';
import { Header } from '@/components/organisms';
import { AppLayout } from '@/components/templates';
import type { MyRecipesStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/authStore';
import { useFavoritesStore } from '@/store/favoritesStore';
import {
  selectFavoriteRecipes,
  selectPersonalRecipes,
  useRecipesStore,
} from '@/store/recipesStore';
import { useTheme } from '@/theme/ThemeContext';
import type { Recipe } from '@/types';

type Props = NativeStackScreenProps<MyRecipesStackParamList, 'MyRecipesHome'>;
type Segment = 'favorites' | 'created';

export function MyRecipesScreen({ navigation }: Props): React.JSX.Element {
  const { theme } = useTheme();
  const userId = useAuthStore((state) => state.session?.id);
  const [segment, setSegment] = useState<Segment>('favorites');

  const {
    catalog,
    personalByUser,
    status,
    error,
    loadRecipes,
    retry,
    deleteRecipe,
  } = useRecipesStore(
    useShallow((state) => ({
      catalog: state.catalog,
      personalByUser: state.personalByUser,
      status: state.status,
      error: state.error,
      loadRecipes: state.loadRecipes,
      retry: state.retry,
      deleteRecipe: state.deleteRecipe,
    })),
  );

  const { favoritesByUser, toggleFavorite } = useFavoritesStore(
    useShallow((state) => ({
      favoritesByUser: state.favoritesByUser,
      toggleFavorite: state.toggleFavorite,
    })),
  );

  useEffect(() => {
    if (status === 'idle') {
      loadRecipes();
    }
  }, [loadRecipes, status]);

  const favoriteIds = useMemo(
    () => (userId ? (favoritesByUser[userId] ?? []) : []),
    [favoritesByUser, userId],
  );

  const personalRecipes = useMemo(
    () => selectPersonalRecipes(personalByUser, userId),
    [personalByUser, userId],
  );

  const favoriteRecipes = useMemo(
    () => selectFavoriteRecipes(catalog, personalByUser, userId, favoriteIds),
    [catalog, favoriteIds, personalByUser, userId],
  );

  const displayedRecipes =
    segment === 'favorites' ? favoriteRecipes : personalRecipes;

  const openProfile = useCallback(() => {
    navigation.getParent()?.getParent()?.navigate('Profile');
  }, [navigation]);

  const openCreateForm = useCallback(() => {
    navigation.navigate('RecipeForm', {});
  }, [navigation]);

  const openEditForm = useCallback(
    (recipeId: string) => {
      navigation.navigate('RecipeForm', { recipeId });
    },
    [navigation],
  );

  const openRecipeDetail = useCallback(
    (recipe: Recipe) => {
      navigation.navigate('RecipeDetail', { recipeId: recipe.id });
    },
    [navigation],
  );

  const confirmDelete = useCallback(
    (recipe: Recipe) => {
      Alert.alert(
        'Supprimer la recette',
        `Voulez-vous vraiment supprimer « ${recipe.title} » ?`,
        [
          { text: 'Annuler', style: 'cancel' },
          {
            text: 'Supprimer',
            style: 'destructive',
            onPress: () => deleteRecipe(recipe.id),
          },
        ],
      );
    },
    [deleteRecipe],
  );

  const renderItem: ListRenderItem<Recipe> = useCallback(
    ({ item }) => (
      <View style={styles.itemContainer}>
        <RecipeCard recipe={item} onPress={openRecipeDetail} />
        <View style={styles.itemActions}>
          {segment === 'created' ? (
            <>
              <Button
                title="Modifier"
                size="sm"
                variant="secondary"
                onPress={() => openEditForm(item.id)}
                style={styles.actionButton}
              />
              <Button
                title="Supprimer"
                size="sm"
                variant="danger"
                onPress={() => confirmDelete(item)}
                style={styles.actionButton}
              />
            </>
          ) : (
            <Button
              title="Retirer des favoris"
              size="sm"
              variant="secondary"
              onPress={() => toggleFavorite(item.id)}
              style={styles.actionButton}
            />
          )}
        </View>
      </View>
    ),
    [confirmDelete, openEditForm, openRecipeDetail, segment, toggleFavorite],
  );

  const isLoadingFavorites = segment === 'favorites' && status === 'loading';
  const favoritesError = segment === 'favorites' ? error : null;

  return (
    <AppLayout
      padded={false}
      header={
        <Header
          title="Mes recettes"
          profileLabel="Profil"
          onProfilePress={openProfile}
        />
      }
    >
      <View
        style={[
          styles.controls,
          {
            paddingHorizontal: theme.spacing.md,
            paddingTop: theme.spacing.md,
            gap: theme.spacing.sm,
          },
        ]}
      >
        <View style={styles.segments}>
          <Button
            title={`Favoris (${favoriteIds.length})`}
            variant={segment === 'favorites' ? 'primary' : 'secondary'}
            size="sm"
            onPress={() => setSegment('favorites')}
            style={styles.segmentButton}
          />
          <Button
            title={`Créées par moi (${personalRecipes.length})`}
            variant={segment === 'created' ? 'primary' : 'secondary'}
            size="sm"
            onPress={() => setSegment('created')}
            style={styles.segmentButton}
          />
        </View>
        <Button title="+ Nouvelle recette" onPress={openCreateForm} />
      </View>

      {isLoadingFavorites ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text
            variant="body"
            color="textSecondary"
            style={{ marginTop: theme.spacing.md }}
          >
            Chargement de vos favoris...
          </Text>
        </View>
      ) : favoritesError ? (
        <View style={[styles.centerState, { padding: theme.spacing.xl }]}>
          <Text variant="body" color="error" style={styles.centerText}>
            {favoritesError}
          </Text>
          <Button
            title="Réessayer"
            onPress={() => retry()}
            style={{ marginTop: theme.spacing.md }}
          />
        </View>
      ) : (
        <FlatList
          data={displayedRecipes}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={
            displayedRecipes.length === 0
              ? [styles.emptyContainer, { padding: theme.spacing.md }]
              : { padding: theme.spacing.md }
          }
          ListEmptyComponent={
            <View style={[styles.centerState, { padding: theme.spacing.xl }]}>
              <Text
                variant="body"
                color="textSecondary"
                style={styles.centerText}
              >
                {segment === 'favorites'
                  ? 'Aucun favori pour le moment. Appuyez sur le cœur d’une recette pour l’ajouter ici.'
                  : 'Vous n’avez pas encore créé de recette personnelle.'}
              </Text>
              {segment === 'created' ? (
                <Button
                  title="Créer ma première recette"
                  onPress={openCreateForm}
                  style={{ marginTop: theme.spacing.md }}
                />
              ) : null}
            </View>
          }
        />
      )}
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  controls: {
    width: '100%',
  },
  segments: {
    flexDirection: 'row',
    gap: 8,
  },
  segmentButton: {
    flex: 1,
  },
  itemContainer: {
    marginBottom: 16,
  },
  itemActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: -6,
  },
  actionButton: {
    flex: 1,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  centerText: {
    textAlign: 'center',
  },
});
