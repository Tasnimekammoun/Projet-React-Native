import { useEffect, useMemo } from 'react';
import { FlatList, Image, Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { Button, Text } from '@/components/atoms';
import { RatingStars } from '@/components/molecules';
import { Header } from '@/components/organisms';
import { AppLayout } from '@/components/templates';
import type { JournalStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/authStore';
import {
  formatJournalDate,
  selectAverageJournalRating,
  useJournalStore,
} from '@/store/journalStore';
import { selectAllRecipes, useRecipesStore } from '@/store/recipesStore';
import { useTheme } from '@/theme/ThemeContext';

type Props = NativeStackScreenProps<JournalStackParamList, 'Journal'>;

export function JournalScreen({ navigation }: Props): React.JSX.Element {
  const { theme } = useTheme();
  const userId = useAuthStore((state) => state.session?.id);
  const entriesByUser = useJournalStore((state) => state.entriesByUser);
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

  const entries = useMemo(
    () => (userId ? (entriesByUser[userId] ?? []) : []),
    [entriesByUser, userId],
  );

  const recipeTitles = useMemo(() => {
    const map = new Map<string, string>();
    selectAllRecipes(catalog, personalByUser, userId).forEach((recipe) => {
      map.set(recipe.id, recipe.title);
    });
    return map;
  }, [catalog, personalByUser, userId]);

  const average = useMemo(
    () => selectAverageJournalRating(entries),
    [entries],
  );

  return (
    <AppLayout
      padded={false}
      header={
        <Header
          title="Carnet"
          profileLabel="Profil"
          onProfilePress={() =>
            navigation.getParent()?.getParent()?.navigate('Profile')
          }
        />
      }
    >
      <View style={[styles.content, { padding: theme.spacing.md }]}>
        <View style={styles.header}>
          <View>
            <Text variant="caption" color="textSecondary">
              {entries.length} plat{entries.length > 1 ? 's' : ''} réalisé
              {entries.length > 1 ? 's' : ''}
            </Text>
            <Text variant="body">
              Note moyenne :{' '}
              {entries.length > 0 ? `${average.toFixed(1)} / 5` : '—'}
            </Text>
          </View>
          <Button
            title="Nouvelle entrée"
            size="sm"
            onPress={() => navigation.navigate('NewEntry', {})}
          />
        </View>
        {entries.length === 0 ? (
          <View style={styles.emptyState}>
            <Text
              variant="body"
              color="textSecondary"
              style={styles.emptyText}
            >
              Aucune entrée dans votre carnet pour le moment. Photographiez un
              plat réalisé et notez vos remarques !
            </Text>
            <Button
              title="Ajouter mon premier plat"
              onPress={() => navigation.navigate('NewEntry', {})}
              style={{ marginTop: theme.spacing.md }}
            />
          </View>
        ) : (
          <FlatList
            data={entries}
            keyExtractor={(entry) => entry.id}
            contentContainerStyle={{ paddingBottom: theme.spacing.lg }}
            renderItem={({ item }) => {
              const title =
                recipeTitles.get(item.recipeId) ?? `Recette ${item.recipeId}`;
              return (
                <Pressable
                  style={[
                    styles.card,
                    {
                      backgroundColor: theme.colors.card,
                      borderColor: theme.colors.border,
                    },
                  ]}
                  onPress={() =>
                    navigation.navigate('EntryDetail', { entryId: item.id })
                  }
                >
                  {item.photoUri ? (
                    <Image source={{ uri: item.photoUri }} style={styles.photo} />
                  ) : null}
                  <Text variant="subtitle">{title}</Text>
                  <Text
                    variant="caption"
                    color="textSecondary"
                    style={{ marginVertical: 4 }}
                  >
                    {formatJournalDate(item.date)}
                  </Text>
                  <RatingStars rating={item.rating} size={18} />
                  {item.comment ? (
                    <Text
                      variant="body"
                      color="textSecondary"
                      numberOfLines={2}
                      style={{ marginTop: 6 }}
                    >
                      {item.comment}
                    </Text>
                  ) : null}
                </Pressable>
              );
            }}
          />
        )}
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  emptyText: {
    textAlign: 'center',
  },
  card: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    marginTop: 12,
  },
  photo: {
    width: '100%',
    height: 160,
    borderRadius: 10,
    marginBottom: 8,
  },
});
