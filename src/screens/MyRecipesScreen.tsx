import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, Text } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import type { MyRecipesStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/authStore';
import { useRecipesStore } from '@/store/recipesStore';

type Props = NativeStackScreenProps<MyRecipesStackParamList, 'MyRecipes'>;

export function MyRecipesScreen({ navigation }: Props): React.JSX.Element {
  const userId = useAuthStore((state) => state.session?.id);
  const recipes = useRecipesStore((state) =>
    userId ? state.personalByUser[userId] ?? [] : [],
  );
  return (
    <AppLayout scrollable padded>
      <Text variant="title">Mes recettes</Text>
      <Button
        title="Nouvelle recette"
        onPress={() =>
          navigation.getParent()?.getParent()?.navigate('RecipeForm', {})
        }
        style={{ marginTop: 16 }}
      />
      {recipes.length === 0 ? (
        <Text variant="body" style={{ marginTop: 16 }}>
          Aucune recette personnelle.
        </Text>
      ) : (
        recipes.map((recipe) => (
          <Button
            key={recipe.id}
            title={recipe.title}
            variant="secondary"
            onPress={() =>
              navigation.navigate('RecipeDetail', { recipeId: recipe.id })
            }
            style={{ marginTop: 8 }}
          />
        ))
      )}
    </AppLayout>
  );
}
