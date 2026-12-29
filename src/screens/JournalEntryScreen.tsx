import { useEffect, useState } from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, Input, Text } from '@/components/atoms';
import { RatingStars } from '@/components/molecules';
import { PhotoPicker } from '@/components/PhotoPicker';
import { AppLayout } from '@/components/templates';
import type {
  JournalStackParamList,
  RootStackParamList,
} from '@/navigation/types';
import { useJournalStore } from '@/store/journalStore';
import { useTheme } from '@/theme/ThemeContext';
import { recipeRepository } from '@/repositories/recipeRepository';
import type { Recipe } from '@/types';

type Props =
  | NativeStackScreenProps<RootStackParamList, 'JournalEntryForm'>
  | NativeStackScreenProps<JournalStackParamList, 'NewEntry'>;

export function JournalEntryScreen({ navigation, route }: Props): React.JSX.Element {
  const { theme } = useTheme();
  const addEntry = useJournalStore((state) => state.addEntry);
  const [photoUri, setPhotoUri] = useState('');
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [recipeId, setRecipeId] = useState(route.params.recipeId);
  const [recipes, setRecipes] = useState<Recipe[]>([]);

  useEffect(() => {
    recipeRepository.getAll().then(setRecipes).catch(() => {
      setError('Impossible de charger les recettes.');
    });
  }, []);

  const save = () => {
    if (!recipeId) {
      setError('Choisissez une recette.');
      return;
    }
    addEntry({
      recipeId,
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
        Recette: {recipeId}
      </Text>
      <View style={{ gap: 6, marginTop: theme.spacing.sm }}>
        {recipes.map((recipe) => (
          <Button
            key={recipe.id}
            title={recipe.title}
            size="sm"
            variant={recipeId === recipe.id ? 'primary' : 'secondary'}
            onPress={() => setRecipeId(recipe.id)}
          />
        ))}
      </View>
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
