import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { Image, Modal, ScrollView, StyleSheet, View } from 'react-native';
import { Badge, Button, Text } from '@/components/atoms';
import { SearchBar } from '@/components/molecules';
import { Header, RecipeList } from '@/components/organisms';
import { AppLayout } from '@/components/templates';
import { recipeRepository } from '@/repositories/recipeRepository';
import { useTheme } from '@/theme/ThemeContext';
import type { Recipe } from '@/types';
import { formatQuantity, scaleQuantity } from '@/utils/scaleQuantity';
import { matchesRecipeSearch } from '@/utils/searchRecipes';
import type { RootStackParamList } from '@/navigation/types';

export function DesignSystemTestScreen(): React.JSX.Element {
  const { isDark, theme } = useTheme();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [servings, setServings] = useState(2);

  const loadRecipes = useCallback(async (isActive: () => boolean = () => true) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await recipeRepository.getAll();
      if (isActive()) {
        setRecipes(data);
      }
    } catch {
      if (isActive()) {
        setError('Impossible de charger les recettes.');
      }
    } finally {
      if (isActive()) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    loadRecipes(() => mounted);
    return () => {
      mounted = false;
    };
  }, [loadRecipes]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const filteredRecipes = useMemo(
    () =>
      recipes.filter((recipe) =>
        matchesRecipeSearch(recipe, debouncedQuery),
      ),
    [recipes, debouncedQuery],
  );

  const handleOpenRecipe = (recipe: Recipe) => {
    setSelectedRecipe(recipe);
    setServings(recipe.servings);
  };

  return (
    <AppLayout
      padded={false}
      header={
        <Header
          title="CookNote"
          profileLabel="Profil"
          onProfilePress={() => navigation.navigate('Profile')}
        />
      }
    >
      <RecipeList
        recipes={filteredRecipes}
        isLoading={isLoading}
        error={error}
        onRetry={() => loadRecipes()}
        onRecipePress={handleOpenRecipe}
        emptyMessage="Aucune recette ne correspond à votre recherche."
        ListHeaderComponent={
          <View style={{ marginBottom: theme.spacing.md }}>
            <SearchBar
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Titre, ingrédient, catégorie..."
            />
          </View>
        }
      />

      <Modal
        visible={selectedRecipe !== null}
        animationType="slide"
        onRequestClose={() => setSelectedRecipe(null)}
      >
        {selectedRecipe ? (
          <View
            style={[
              styles.modalContainer,
              { backgroundColor: theme.colors.background },
            ]}
          >
            <ScrollView contentContainerStyle={{ padding: theme.spacing.md }}>
              <Image
                source={{ uri: selectedRecipe.image }}
                style={styles.detailImage}
                resizeMode="cover"
              />

              <View style={[styles.detailHeader, { marginTop: theme.spacing.md }]}>
                <Text variant="title">{selectedRecipe.title}</Text>
                <View style={styles.metaRow}>
                  <Badge label={selectedRecipe.category} variant="primary" />
                  <Badge label={selectedRecipe.difficulty} variant="success" />
                  <Text variant="caption" color="textSecondary">
                    {selectedRecipe.durationMin} min
                  </Text>
                </View>
              </View>

              <View style={[styles.servingsRow, { marginTop: theme.spacing.md }]}>
                <Text variant="subtitle">
                  Ingrédients ({servings} pers.)
                </Text>
                <View style={styles.servingsControls}>
                  <Button
                    title="-"
                    size="sm"
                    variant="secondary"
                    onPress={() => setServings((s) => Math.max(1, s - 1))}
                  />
                  <Button
                    title="+"
                    size="sm"
                    variant="secondary"
                    onPress={() => setServings((s) => Math.min(8, s + 1))}
                  />
                </View>
              </View>

              <View style={{ marginTop: theme.spacing.sm, gap: 6 }}>
                {selectedRecipe.ingredients.map((ingredient) => {
                  const qty = scaleQuantity(
                    ingredient.quantity,
                    selectedRecipe.servings,
                    servings,
                  );
                  return (
                    <Text key={ingredient.name} variant="body">
                      • {ingredient.name} : {formatQuantity(qty)} {ingredient.unit}
                    </Text>
                  );
                })}
              </View>

              <Text
                variant="subtitle"
                style={{ marginTop: theme.spacing.lg, marginBottom: theme.spacing.sm }}
              >
                Étapes
              </Text>
              <View style={{ gap: 8 }}>
                {selectedRecipe.steps.map((step, index) => (
                  <Text key={step} variant="body">
                    {index + 1}. {step}
                  </Text>
                ))}
              </View>

              <Button
                title="Fermer"
                variant="secondary"
                onPress={() => setSelectedRecipe(null)}
                style={{ marginTop: theme.spacing.xl }}
              />
            </ScrollView>
          </View>
        ) : null}
      </Modal>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
  },
  detailImage: {
    width: '100%',
    height: 220,
    borderRadius: 16,
  },
  detailHeader: {
    gap: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  servingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  servingsControls: {
    flexDirection: 'row',
    gap: 8,
  },
});
