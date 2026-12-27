import { useState } from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, Input, Text } from '@/components/atoms';
import { RatingStars } from '@/components/molecules';
import { PhotoPicker } from '@/components/PhotoPicker';
import { AppLayout } from '@/components/templates';
import type { RootStackParamList } from '@/navigation/types';
import { useJournalStore } from '@/store/journalStore';
import { useTheme } from '@/theme/ThemeContext';

type Props = NativeStackScreenProps<RootStackParamList, 'JournalEntryForm'>;

export function JournalEntryScreen({ navigation, route }: Props): React.JSX.Element {
  const { theme } = useTheme();
  const addEntry = useJournalStore((state) => state.addEntry);
  const [photoUri, setPhotoUri] = useState('');
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string | null>(null);

  const save = () => {
    if (!route.params?.recipeId) {
      setError('Choisissez une recette.');
      return;
    }
    addEntry({
      recipeId: route.params.recipeId,
      photoUri,
      date: new Date().toISOString(),
      rating,
      comment,
    });
    navigation.goBack();
  };

  return (
    <AppLayout scrollable padded>
      <Text variant="title">Nouvelle entree</Text>
      <Text variant="caption" style={{ marginTop: theme.spacing.md }}>
        Recette: {route.params.recipeId}
      </Text>
      <PhotoPicker value={photoUri || null} onChange={setPhotoUri} />
      <View style={{ marginTop: theme.spacing.md }}>
        <RatingStars rating={rating} onChange={(value) => setRating(value)} />
      </View>
      <Input
        label="Commentaire"
        value={comment}
        onChangeText={setComment}
        multiline
        numberOfLines={4}
        containerStyle={{ marginTop: theme.spacing.md }}
      />
      {error ? <Text variant="caption" color="error">{error}</Text> : null}
      <Button title="Enregistrer" onPress={save} style={{ marginTop: theme.spacing.md }} />
    </AppLayout>
  );
}
