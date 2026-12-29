import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  View,
  type ListRenderItem,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { Button, Text } from '@/components/atoms';
import { RecipeCard, SearchBar } from '@/components/molecules';
import { Header, RecipeList } from '@/components/organisms';
import { AppLayout } from '@/components/templates';
import { useDebounce } from '@/hooks';
import type { DiscoverStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/authStore';
import { selectPersonalRecipes, useRecipesStore } from '@/store/recipesStore';
import { useTheme } from '@/theme/ThemeContext';
import type { Difficulty, Recipe } from '@/types';
import {
  CATEGORIES,
  DIFFICULTY_LABELS,
  DURATION_FILTERS,
  type CategoryMeta,
} from '@/utils/categories';
import { matchesRecipeSearch } from '@/utils/searchRecipes';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'DiscoverHome'>;

const DIFFICULTY_OPTIONS: ReadonlyArray<Difficulty | 'all'> = [
  'all',
  'facile',
  'moyen',
  'difficile',
];

export function DiscoverScreen({ navigation }: Props): React.JSX.Element {
  const { theme } = useTheme();
  const userId = useAuthStore((state) => state.session?.id);
  const {
    catalog,
    personalByUser,
    catalogStatus,
    catalogError,
    loadRecipes,
    searchCatalog,
    getRandomRecipe,
  } = useRecipesStore(
    useShallow((state) => ({
      catalog: state.catalog,
      personalByUser: state.personalByUser,
      catalogStatus: state.status,
      catalogError: state.error,
      loadRecipes: state.loadRecipes,
      searchCatalog: state.searchCatalog,
      getRandomRecipe: state.getRandomRecipe,
    })),
  );

  const [recipeOfTheDay, setRecipeOfTheDay] = useState<Recipe | null>(null);
  const [dailyLoading, setDailyLoading] = useState(true);
  const [dailyError, setDailyError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedQuery = useDebounce(searchQuery, 400);
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'all'>(
    'all',
  );
  const [maxDuration, setMaxDuration] = useState<number | null>(null);

  const [searchResults, setSearchResults] = useState<Recipe[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const personalRecipes = useMemo(
    () => selectPersonalRecipes(personalByUser, userId),
    [personalByUser, userId],
  );

  const hasActiveFilters =
    debouncedQuery.trim().length > 0 ||
    difficultyFilter !== 'all' ||
    maxDuration !== null;

  const fetchRecipeOfTheDay = useCallback(
    async (isActive: () => boolean = () => true) => {
      setDailyLoading(true);
      setDailyError(null);
      try {
        const random = await getRandomRecipe();
        if (isActive()) {
          setRecipeOfTheDay(random);
        }
      } catch (err) {
        if (isActive()) {
          setDailyError(
            err instanceof Error
              ? err.message
              : 'Impossible de charger la recette du jour.',
          );
        }
      } finally {
        if (isActive()) {
          setDailyLoading(false);
        }
      }
    },
    [getRandomRecipe],
  );

  useEffect(() => {
    let mounted = true;
    if (catalogStatus === 'idle') {
      loadRecipes();
    }
    fetchRecipeOfTheDay(() => mounted);
    return () => {
      mounted = false;
    };
  }, [catalogStatus, fetchRecipeOfTheDay, loadRecipes]);

  const runSearch = useCallback(
    async (query: string, isActive: () => boolean = () => true) => {
      setSearchLoading(true);
      setSearchError(null);
      try {
        const found = await searchCatalog(query);
        if (isActive()) {
          setSearchResults(found);
        }
      } catch (err) {
        if (isActive()) {
          setSearchError(
            err instanceof Error
              ? err.message
              : 'Impossible de rechercher les recettes.',
          );
        }
      } finally {
        if (isActive()) {
          setSearchLoading(false);
        }
      }
    },
    [searchCatalog],
  );

  useEffect(() => {
    if (!hasActiveFilters) {
      setSearchError(null);
      setSearchLoading(false);
      return;
    }

    let mounted = true;
    runSearch(debouncedQuery, () => mounted);
    return () => {
      mounted = false;
    };
  }, [debouncedQuery, hasActiveFilters, runSearch]);

  const filteredResults = useMemo(() => {
    if (!hasActiveFilters) {
      return [];
    }
    const matchingPersonal = personalRecipes.filter((recipe) =>
      matchesRecipeSearch(recipe, debouncedQuery),
    );
    const merged = [...matchingPersonal, ...searchResults];

    return merged.filter((recipe) => {
      if (difficultyFilter !== 'all' && recipe.difficulty !== difficultyFilter) {
        return false;
      }
      if (maxDuration !== null && recipe.durationMin > maxDuration) {
        return false;
      }
      return true;
    });
  }, [
    debouncedQuery,
    difficultyFilter,
    hasActiveFilters,
    maxDuration,
    personalRecipes,
    searchResults,
  ]);

  const categoryCounts = useMemo(() => {
    const all = [...personalRecipes, ...catalog];
    return all.reduce<Record<string, number>>((acc, recipe) => {
      acc[recipe.category] = (acc[recipe.category] ?? 0) + 1;
      return acc;
    }, {});
  }, [catalog, personalRecipes]);

  const openProfile = useCallback(() => {
    navigation.getParent()?.getParent()?.navigate('Profile');
  }, [navigation]);

  const openRecipeDetail = useCallback(
    (recipe: Recipe) => {
      navigation.navigate('RecipeDetail', { recipeId: recipe.id });
    },
    [navigation],
  );

  const openCategory = useCallback(
    (category: CategoryMeta) => {
      navigation.navigate('Category', {
        category: category.id,
        title: category.label,
      });
    },
    [navigation],
  );

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setDifficultyFilter('all');
    setMaxDuration(null);
  }, []);

  const renderCategoryItem: ListRenderItem<CategoryMeta> = useCallback(
    ({ item }) => {
      const count = categoryCounts[item.id] ?? 0;
      return (
        <Pressable
          onPress={() => openCategory(item)}
          accessibilityRole="button"
          accessibilityLabel={`Ouvrir la catégorie ${item.label}`}
          style={({ pressed }) => [
            styles.categoryCard,
            {
              backgroundColor: theme.colors.card,
              borderColor: theme.colors.border,
              opacity: pressed ? 0.88 : 1,
            },
          ]}
        >
          <Text style={styles.categoryEmoji}>{item.emoji}</Text>
          <Text variant="subtitle" numberOfLines={1}>
            {item.label}
          </Text>
          <Text
            variant="caption"
            color="textSecondary"
            numberOfLines={1}
            style={{ marginTop: theme.spacing.xs }}
          >
            {item.description}
          </Text>
          <Text
            variant="caption"
            color="primary"
            style={[styles.categoryCount, { marginTop: theme.spacing.sm }]}
          >
            {catalogStatus === 'loading' && count === 0
              ? '...'
              : `${count} recette${count > 1 ? 's' : ''}`}
          </Text>
        </Pressable>
      );
    },
    [catalogStatus, categoryCounts, openCategory, theme],
  );

  const filtersHeader = (
    <View style={{ marginBottom: theme.spacing.md }}>
      <SearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Rechercher un titre ou un ingrédient..."
      />

      <Text
        variant="caption"
        color="textSecondary"
        style={{ marginTop: theme.spacing.sm, marginBottom: theme.spacing.xs }}
      >
        Difficulté
      </Text>
      <View style={styles.chipRow}>
        {DIFFICULTY_OPTIONS.map((option) => (
          <Button
            key={option}
            title={option === 'all' ? 'Toutes' : DIFFICULTY_LABELS[option]}
            size="sm"
            variant={difficultyFilter === option ? 'primary' : 'secondary'}
            onPress={() => setDifficultyFilter(option)}
          />
        ))}
      </View>

      <Text
        variant="caption"
        color="textSecondary"
        style={{ marginTop: theme.spacing.sm, marginBottom: theme.spacing.xs }}
      >
        Durée maximale
      </Text>
      <View style={styles.chipRow}>
        {DURATION_FILTERS.map((option) => (
          <Button
            key={option.label}
            title={option.label}
            size="sm"
            variant={maxDuration === option.value ? 'primary' : 'secondary'}
            onPress={() => setMaxDuration(option.value)}
          />
        ))}
      </View>

      {hasActiveFilters ? (
        <View style={[styles.sectionHeader, { marginTop: theme.spacing.md }]}>
          <Text variant="subtitle">Résultats</Text>
          <Button
            title="Réinitialiser"
            size="sm"
            variant="secondary"
            onPress={resetFilters}
          />
        </View>
      ) : null}
    </View>
  );

  const discoveryHeader = (
    <View>
      {filtersHeader}

      <View style={[styles.sectionHeader, { marginTop: theme.spacing.sm }]}>
        <Text variant="subtitle">Recette du jour</Text>
        <Button
          title="Une autre"
          size="sm"
          variant="secondary"
          loading={dailyLoading}
          onPress={() => fetchRecipeOfTheDay()}
        />
      </View>

      <View style={{ marginTop: theme.spacing.sm }}>
        {dailyLoading && !recipeOfTheDay ? (
          <View
            style={[
              styles.stateCard,
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <ActivityIndicator size="small" color={theme.colors.primary} />
            <Text
              variant="caption"
              color="textSecondary"
              style={{ marginTop: theme.spacing.xs }}
            >
              Tirage d’une recette...
            </Text>
          </View>
        ) : dailyError ? (
          <View
            style={[
              styles.stateCard,
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.error,
              },
            ]}
          >
            <Text variant="body" color="error" style={styles.centeredText}>
              {dailyError}
            </Text>
            <Button
              title="Réessayer"
              size="sm"
              onPress={() => fetchRecipeOfTheDay()}
              style={{ marginTop: theme.spacing.sm }}
            />
          </View>
        ) : recipeOfTheDay ? (
          <RecipeCard recipe={recipeOfTheDay} onPress={openRecipeDetail} />
        ) : null}
      </View>

      {catalogError ? (
        <View
          style={[
            styles.stateCard,
            {
              backgroundColor: theme.colors.card,
              borderColor: theme.colors.error,
              marginBottom: theme.spacing.md,
            },
          ]}
        >
          <Text variant="body" color="error" style={styles.centeredText}>
            {catalogError}
          </Text>
          <Button
            title="Réessayer"
            size="sm"
            onPress={() => loadRecipes()}
            style={{ marginTop: theme.spacing.sm }}
          />
        </View>
      ) : null}

      <Text
        variant="subtitle"
        style={{ marginTop: theme.spacing.xs, marginBottom: theme.spacing.sm }}
      >
        Catégories
      </Text>
    </View>
  );

  return (
    <AppLayout
      padded={false}
      header={
        <Header
          title="Découvrir"
          profileLabel="Profil"
          onProfilePress={openProfile}
        />
      }
    >
      {hasActiveFilters ? (
        <RecipeList
          recipes={filteredResults}
          isLoading={searchLoading}
          error={searchError}
          onRetry={() => runSearch(debouncedQuery)}
          onRecipePress={openRecipeDetail}
          emptyMessage="Aucune recette ne correspond à votre recherche ou vos filtres."
          ListHeaderComponent={
            <View style={{ marginBottom: theme.spacing.xs }}>
              {filtersHeader}
            </View>
          }
        />
      ) : (
        <FlatList
          data={CATEGORIES}
          keyExtractor={(item) => item.id}
          numColumns={2}
          renderItem={renderCategoryItem}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={{ padding: theme.spacing.md }}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={discoveryHeader}
          ListEmptyComponent={
            <View style={styles.stateCard}>
              <Text variant="body" color="textSecondary">
                Aucune catégorie disponible.
              </Text>
            </View>
          }
        />
      )}
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  gridRow: {
    gap: 12,
    marginBottom: 12,
  },
  categoryCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    minHeight: 130,
    justifyContent: 'center',
    elevation: 1,
  },
  categoryEmoji: {
    fontSize: 30,
    marginBottom: 8,
  },
  categoryCount: {
    fontWeight: '700',
  },
  stateCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  centeredText: {
    textAlign: 'center',
  },
});
