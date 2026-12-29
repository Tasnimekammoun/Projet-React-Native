import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image, StyleSheet } from 'react-native';
import { Text } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import type { JournalStackParamList, RootStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/authStore';
import { useJournalStore } from '@/store/journalStore';

type Props =
  | NativeStackScreenProps<RootStackParamList, 'JournalEntryDetail'>
  | NativeStackScreenProps<JournalStackParamList, 'EntryDetail'>;

export function JournalEntryDetailScreen({ route }: Props): React.JSX.Element {
  const userId = useAuthStore((state) => state.session?.id);
  const entry = useJournalStore((state) =>
    userId
      ? (state.entriesByUser[userId] ?? []).find(
          (item) => item.id === route.params.entryId,
        )
      : undefined,
  );
  if (!entry) {
    return (
      <AppLayout padded>
        <Text variant="body">Entree introuvable.</Text>
      </AppLayout>
    );
  }
  return (
    <AppLayout scrollable padded>
      <Text variant="title">Recette {entry.recipeId}</Text>
      <Text variant="caption">{entry.date}</Text>
      <Text variant="subtitle">Note: {entry.rating}/5</Text>
      {entry.photoUri ? (
        <Image source={{ uri: entry.photoUri }} style={styles.photo} />
      ) : null}
      {entry.comment ? <Text variant="body">{entry.comment}</Text> : null}
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  photo: {
    width: '100%',
    height: 220,
    borderRadius: 12,
    marginVertical: 16,
  },
});
