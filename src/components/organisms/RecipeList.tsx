import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  View,
  type ListRenderItem,
} from 'react-native';
import { Button, Text } from '@/components/atoms';
import { RecipeCard } from '@/components/molecules';
import { useTheme } from '@/theme/ThemeContext';
import type { Recipe } from '@/types';

export interface RecipeListProps {
  recipes: Recipe[];
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onRecipePress?: (recipe: Recipe) => void;
  emptyMessage?: string;
  ListHeaderComponent?: React.ReactElement;
}

export function RecipeList({
  recipes,
  isLoading = false,
  error = null,
  onRetry,
  onRecipePress,
  emptyMessage = 'Aucune recette trouvée.',
  ListHeaderComponent,
}: RecipeListProps): React.JSX.Element {
  const { theme } = useTheme();

  if (isLoading) {
    return (
      <View style={styles.flex}>
        {ListHeaderComponent}
        <View style={[styles.centerState, { padding: theme.spacing.xl }]}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text
            variant="body"
            color="textSecondary"
            style={{ marginTop: theme.spacing.md }}
          >
            Chargement des recettes...
          </Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.flex}>
        {ListHeaderComponent}
        <View style={[styles.centerState, { padding: theme.spacing.xl }]}>
          <Text variant="body" color="error" style={styles.centerText}>
            {error}
          </Text>
          {onRetry ? (
            <Button
              title="Réessayer"
              variant="primary"
              onPress={onRetry}
              style={{ marginTop: theme.spacing.md }}
            />
          ) : null}
        </View>
      </View>
    );
  }

  const renderItem: ListRenderItem<Recipe> = ({ item }) => (
    <RecipeCard recipe={item} onPress={onRecipePress} />
  );

  return (
    <FlatList
      data={recipes}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      ListHeaderComponent={ListHeaderComponent}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={
        recipes.length === 0
          ? [styles.emptyContainer, { padding: theme.spacing.md }]
          : { padding: theme.spacing.md }
      }
      ListEmptyComponent={
        <View style={[styles.centerState, { padding: theme.spacing.xl }]}>
          <Text variant="body" color="textSecondary" style={styles.centerText}>
            {emptyMessage}
          </Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  flex: {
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
