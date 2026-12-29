import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import QRCode from 'react-native-qrcode-svg';
import { useShallow } from 'zustand/react/shallow';
import { Badge, Button, Text } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import type {
  DiscoverStackParamList,
  MyRecipesStackParamList,
  RootStackParamList,
} from '@/navigation/types';
import { useAuthStore } from '@/store/authStore';
import { useFavoritesStore } from '@/store/favoritesStore';
import { selectPersonalRecipes, useRecipesStore } from '@/store/recipesStore';
import { useShoppingStore } from '@/store/shoppingStore';
import { useTheme } from '@/theme/ThemeContext';
import type { Recipe } from '@/types';
import { CATEGORY_LABELS } from '@/utils/categories';
import { formatQuantity, scaleQuantity } from '@/utils/scaleQuantity';

type RecipeDetailParamList = Pick<
  RootStackParamList & DiscoverStackParamList & MyRecipesStackParamList,
  'RecipeDetail' | 'RecipeForm'
>;

type Props = NativeStackScreenProps<RecipeDetailParamList, 'RecipeDetail'>;

export function RecipeDetailScreen({
  navigation,
  route,
}: Props): React.JSX.Element {
  const { theme } = useTheme();
  const { recipeId } = route.params;
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [servings, setServings] = useState(2);
  const [qrVisible, setQrVisible] = useState(false);

  const userId = useAuthStore((state) => state.session?.id);
  const { personalByUser, getRecipeById } = useRecipesStore(
    useShallow((state) => ({
      personalByUser: state.personalByUser,
      getRecipeById: state.getRecipeById,
    })),
  );
  const { favoritesByUser, toggleFavorite } = useFavoritesStore(
    useShallow((state) => ({
      favoritesByUser: state.favoritesByUser,
      toggleFavorite: state.toggleFavorite,
    })),
  );
  const addFromRecipe = useShoppingStore((state) => state.addFromRecipe);

  const isPersonal = useMemo(
    () =>
      selectPersonalRecipes(personalByUser, userId).some(
        (item) => item.id === recipeId,
      ),
    [personalByUser, recipeId, userId],
  );

  const isFavorite = useMemo(
    () =>
      userId ? (favoritesByUser[userId] ?? []).includes(recipeId) : false,
    [favoritesByUser, recipeId, userId],
  );

  const loadRecipe = useCallback(
    async (isActive: () => boolean = () => true) => {
      setIsLoading(true);
      setError(null);
      try {
        const found = await getRecipeById(recipeId);
        if (isActive()) {
          setRecipe(found);
          setServings(found.servings);
        }
      } catch (loadError: unknown) {
        if (isActive()) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Impossible de charger la recette.',
          );
        }
      } finally {
        if (isActive()) {
          setIsLoading(false);
        }
      }
    },
    [getRecipeById, recipeId],
  );

  useEffect(() => {
    let active = true;
    loadRecipe(() => active);
    return () => {
      active = false;
    };
  }, [loadRecipe]);

  const handleAddToShopping = useCallback(() => {
    if (!recipe) {
      return;
    }
    addFromRecipe(recipe, servings);
    Alert.alert(
      'Liste de courses',
      `${recipe.ingredients.length} ingrédient(s) ajouté(s) pour ${servings} personne(s).`,
    );
  }, [addFromRecipe, recipe, servings]);

  const handleEdit = useCallback(() => {
    navigation.navigate('RecipeForm', { recipeId });
  }, [navigation, recipeId]);

  if (isLoading) {
    return (
      <AppLayout padded>
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text
            variant="body"
            color="textSecondary"
            style={{ marginTop: theme.spacing.md }}
          >
            Chargement de la recette...
          </Text>
        </View>
      </AppLayout>
    );
  }

  if (error || !recipe) {
    return (
      <AppLayout padded>
        <View style={styles.centerState}>
          <Text variant="title">Erreur</Text>
          <Text
            variant="body"
            color="error"
            style={[styles.centerText, { marginTop: theme.spacing.sm }]}
          >
            {error ?? 'Recette introuvable.'}
          </Text>
          <Button
            title="Réessayer"
            onPress={() => loadRecipe()}
            style={{ marginTop: theme.spacing.md }}
          />
        </View>
      </AppLayout>
    );
  }

  const hasImage = recipe.image.trim().length > 0;
  const qrValue = `cooknote://recipe/${recipe.id}`;

  return (
    <AppLayout padded={false} scrollable>
      {hasImage ? (
        <Image
          source={{ uri: recipe.image }}
          style={styles.image}
          resizeMode="cover"
        />
      ) : (
        <View
          style={[
            styles.image,
            styles.placeholder,
            { backgroundColor: theme.colors.surface },
          ]}
        >
          <Text variant="title">🍽️</Text>
          <Text variant="caption" color="textSecondary">
            Sans photo
          </Text>
        </View>
      )}
      <View style={{ padding: theme.spacing.md }}>
        <Text variant="title">{recipe.title}</Text>
        <View style={[styles.row, { marginTop: theme.spacing.sm }]}>
          <Badge label={CATEGORY_LABELS[recipe.category]} variant="primary" />
          <Badge
            label={recipe.difficulty}
            variant={
              recipe.difficulty === 'facile'
                ? 'success'
                : recipe.difficulty === 'difficile'
                  ? 'error'
                  : 'primary'
            }
          />
          <Text variant="caption" color="textSecondary">
            {recipe.durationMin} min
          </Text>
        </View>

        <View
          style={[
            styles.servingsCard,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              marginTop: theme.spacing.md,
            },
          ]}
        >
          <Text variant="subtitle">
            {servings} personne{servings > 1 ? 's' : ''}
          </Text>
          <View style={styles.row}>
            <Button
              title="-"
              size="sm"
              variant="secondary"
              disabled={servings <= 1}
              onPress={() => setServings((value) => Math.max(1, value - 1))}
            />
            <Button
              title="+"
              size="sm"
              variant="secondary"
              disabled={servings >= 8}
              onPress={() => setServings((value) => Math.min(8, value + 1))}
            />
          </View>
        </View>

        <Text
          variant="subtitle"
          style={{ marginTop: theme.spacing.lg, marginBottom: theme.spacing.sm }}
        >
          Ingrédients
        </Text>
        <View style={styles.listGap}>
          {recipe.ingredients.map((ingredient, index) => (
            <Text key={`${ingredient.name}-${index}`} variant="body">
              • {ingredient.name} :{' '}
              {formatQuantity(
                scaleQuantity(ingredient.quantity, recipe.servings, servings),
              )}{' '}
              {ingredient.unit}
            </Text>
          ))}
        </View>

        <Text
          variant="subtitle"
          style={{ marginTop: theme.spacing.lg, marginBottom: theme.spacing.sm }}
        >
          Étapes
        </Text>
        <View style={styles.listGap}>
          {recipe.steps.map((step, index) => (
            <Text key={`${index}-${step}`} variant="body">
              {index + 1}. {step}
            </Text>
          ))}
        </View>

        <View style={{ marginTop: theme.spacing.lg, gap: theme.spacing.sm }}>
          <Button
            title={
              isFavorite ? '❤️ Retirer des favoris' : '🤍 Ajouter aux favoris'
            }
            variant="secondary"
            onPress={() => toggleFavorite(recipe.id)}
          />
          <Button
            title="Ajouter à ma liste de courses"
            onPress={handleAddToShopping}
          />
          <Button
            title="Partager (QR code)"
            variant="secondary"
            onPress={() => setQrVisible(true)}
          />
          {isPersonal ? (
            <Button
              title="Modifier cette recette"
              variant="secondary"
              onPress={handleEdit}
            />
          ) : null}
        </View>
      </View>

      <Modal
        visible={qrVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setQrVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.qrCard,
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Text variant="subtitle" style={styles.centerText}>
              {recipe.title}
            </Text>
            <View style={styles.qrWrapper}>
              <QRCode value={qrValue} size={210} backgroundColor="#FFFFFF" />
            </View>
            <Text
              variant="caption"
              color="textSecondary"
              style={styles.centerText}
            >
              Scannez ce code avec CookNote
            </Text>
            <Text
              variant="caption"
              color="primary"
              style={[styles.centerText, { marginTop: 4 }]}
            >
              {qrValue}
            </Text>
            <Button
              title="Fermer"
              onPress={() => setQrVisible(false)}
              style={{ marginTop: theme.spacing.md, width: '100%' }}
            />
          </View>
        </View>
      </Modal>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  image: {
    width: '100%',
    height: 220,
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  servingsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  listGap: {
    gap: 6,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerText: {
    textAlign: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  qrCard: {
    width: '100%',
    maxWidth: 320,
    borderWidth: 1,
    borderRadius: 18,
    padding: 20,
    alignItems: 'center',
  },
  qrWrapper: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 12,
    marginVertical: 16,
  },
});
