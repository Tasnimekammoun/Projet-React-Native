import { useEffect, useMemo } from 'react';
import { Alert, Image, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { Button, Text } from '@/components/atoms';
import { RatingStars } from '@/components/molecules';
import { AppLayout } from '@/components/templates';
import type {
  JournalStackParamList,
  RootStackParamList,
} from '@/navigation/types';
import { useAuthStore } from '@/store/authStore';
import { formatJournalDate, useJournalStore } from '@/store/journalStore';
import { selectAllRecipes, useRecipesStore } from '@/store/recipesStore';
import { useTheme } from '@/theme/ThemeContext';

type Props =
  | NativeStackScreenProps<RootStackParamList, 'JournalEntryDetail'>
  | NativeStackScreenProps<JournalStackParamList, 'EntryDetail'>;

export function JournalEntryDetailScreen({
  navigation,
  route,
}: Props): React.JSX.Element {
  const { theme } = useTheme();
  const userId = useAuthStore((state) => state.session?.id);
  const { entriesByUser, deleteEntry } = useJournalStore(
    useShallow((state) => ({
      entriesByUser: state.entriesByUser,
      deleteEntry: state.deleteEntry,
    })),
  );
  const { catalog, personalByUser, status, loadRecipes } = useRecipesStore(
    useShallow((state) => ({
      catalog: state.catalog,
      personalByUser: state.personalByUser,
      status: state.status,
      loadRecipes: state.loadRecipes,
    })),
  );

  useEffect(() => {
    if (status === 'idle') {
      loadRecipes();
    }
  }, [loadRecipes, status]);

  const entry = useMemo(() => {
    if (!userId) return undefined;
    return (entriesByUser[userId] ?? []).find(
      (item) => item.id === route.params.entryId,
    );
  }, [entriesByUser, route.params.entryId, userId]);

  const recipe = useMemo(() => {
    if (!entry) return undefined;
    return selectAllRecipes(catalog, personalByUser, userId).find(
      (item) => item.id === entry.recipeId,
    );
  }, [catalog, entry, personalByUser, userId]);

  if (!entry) {
    return (
      <AppLayout padded>
        <Text variant="body" color="textSecondary">
          Entrée introuvable.
        </Text>
      </AppLayout>
    );
  }

  const handleOpenRecipe = () => {
    navigation
      .getParent()
      ?.getParent()
      ?.navigate('RecipeDetail', { recipeId: entry.recipeId });
  };

  const handleDelete = () => {
    Alert.alert(
      'Supprimer l’entrée',
      'Voulez-vous vraiment supprimer cette entrée du carnet ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => {
            deleteEntry(entry.id);
            navigation.goBack();
          },
        },
      ],
    );
  };

  return (
    <AppLayout scrollable padded>
      {entry.photoUri ? (
        <Image source={{ uri: entry.photoUri }} style={styles.photo} />
      ) : null}
      <Text variant="title">
        {recipe?.title ?? `Recette ${entry.recipeId}`}
      </Text>
      <Text
        variant="caption"
        color="textSecondary"
        style={{ marginTop: theme.spacing.xs, marginBottom: theme.spacing.sm }}
      >
        Cuisiné le {formatJournalDate(entry.date)}
      </Text>
      <RatingStars rating={entry.rating} size={24} />
      {entry.comment ? (
        <View
          style={[
            styles.commentBox,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              marginTop: theme.spacing.md,
            },
          ]}
        >
          <Text variant="caption" color="textSecondary" style={{ marginBottom: 4 }}>
            Mes remarques
          </Text>
          <Text variant="body">{entry.comment}</Text>
        </View>
      ) : null}
      <View style={{ marginTop: theme.spacing.lg, gap: theme.spacing.sm }}>
        {recipe ? (
          <Button
            title="Voir la recette"
            variant="secondary"
            onPress={handleOpenRecipe}
          />
        ) : null}
        <Button
          title="Supprimer cette entrée"
          variant="danger"
          onPress={handleDelete}
        />
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  photo: {
    width: '100%',
    height: 240,
    borderRadius: 14,
    marginBottom: 16,
  },
  commentBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
  },
});
