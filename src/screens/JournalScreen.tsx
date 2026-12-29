import { FlatList, Image, Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, Text } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import type { JournalStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/authStore';
import {
  selectAverageJournalRating,
  useJournalStore,
} from '@/store/journalStore';
import { useTheme } from '@/theme/ThemeContext';

type Props = NativeStackScreenProps<JournalStackParamList, 'Journal'>;

export function JournalScreen({ navigation }: Props): React.JSX.Element {
  const { theme } = useTheme();
  const userId = useAuthStore((state) => state.session?.id);
  const entries = useJournalStore((state) =>
    userId ? state.entriesByUser[userId] ?? [] : [],
  );
  const average = selectAverageJournalRating(entries);

  return (
    <AppLayout padded>
      <View style={styles.header}>
        <View>
          <Text variant="title">Carnet</Text>
          <Text variant="caption">Note moyenne: {average.toFixed(1)} / 5</Text>
        </View>
        <Button
          title="Nouvelle entree"
          size="sm"
          onPress={() =>
            navigation.navigate('NewEntry', { recipeId: 'r-001' })
          }
        />
      </View>
      {entries.length === 0 ? (
        <Text variant="body" style={{ marginTop: theme.spacing.lg }}>
          Aucune entree dans votre carnet.
        </Text>
      ) : (
        <FlatList
          data={entries}
          keyExtractor={(entry) => entry.id}
          renderItem={({ item }) => (
            <Pressable
              style={[
                styles.card,
                {
                  backgroundColor: theme.colors.surface,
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
              <Text variant="subtitle">Recette {item.recipeId}</Text>
              <Text variant="caption">{item.date}</Text>
              <Text variant="body">Note: {item.rating}/5</Text>
              {item.comment ? (
                <Text variant="body" color="textSecondary">
                  {item.comment}
                </Text>
              ) : null}
            </Pressable>
          )}
        />
      )}
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
  },
  photo: {
    width: '100%',
    height: 150,
    borderRadius: 10,
    marginBottom: 8,
  },
});
