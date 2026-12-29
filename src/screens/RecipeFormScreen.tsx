import { useMemo, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, Input, Text } from '@/components/atoms';
import { PhotoPicker } from '@/components/PhotoPicker';
import { AppLayout } from '@/components/templates';
import type { RootStackParamList } from '@/navigation/types';
import { useRecipesStore } from '@/store/recipesStore';
import { useTheme } from '@/theme/ThemeContext';
import type { Category, Difficulty, Ingredient } from '@/types';
import { useAuthStore } from '@/store/authStore';

type Props = NativeStackScreenProps<RootStackParamList, 'RecipeForm'>;

export function RecipeFormScreen({ navigation, route }: Props): React.JSX.Element {
  const { theme } = useTheme();
  const personalByUser = useRecipesStore((state) => state.personalByUser);
  const { addRecipe, updateRecipe } = useRecipesStore();
  const userId = useAuthStore.getState().session?.id;
  const current = personalByUser[userId ?? '']?.find(
    (recipe) => recipe.id === route.params?.recipeId,
  );
  const [title, setTitle] = useState(current?.title ?? '');
  const [category, setCategory] = useState<Category>(current?.category ?? 'plat');
  const [difficulty, setDifficulty] = useState<Difficulty>(
    current?.difficulty ?? 'facile',
  );
  const [duration, setDuration] = useState(String(current?.durationMin ?? 30));
  const [servings, setServings] = useState(String(current?.servings ?? 2));
  const [image, setImage] = useState(current?.image ?? '');
  const [ingredients, setIngredients] = useState<Ingredient[]>(
    current?.ingredients ?? [{ name: '', quantity: 1, unit: '' }],
  );
  const [steps, setSteps] = useState<string[]>(
    current?.steps ?? [''],
  );
  const [error, setError] = useState<string | null>(null);

  const categoryOptions = useMemo<Category[]>(
    () => ['entree', 'plat', 'dessert', 'petit-dejeuner', 'snack'],
    [],
  );

  const save = () => {
    const validIngredients = ingredients.filter(
      (ingredient) =>
        ingredient.name.trim() &&
        Number.isFinite(ingredient.quantity) &&
        ingredient.quantity > 0 &&
        ingredient.unit.trim(),
    );
    const validSteps = steps.filter((step) => step.trim());
    const durationNumber = Number(duration);
    const servingsNumber = Number(servings);
    if (
      !title.trim() ||
      validIngredients.length === 0 ||
      validSteps.length === 0 ||
      !Number.isFinite(durationNumber) ||
      durationNumber <= 0 ||
      !Number.isFinite(servingsNumber) ||
      servingsNumber <= 0
    ) {
      setError('Completez tous les champs. Les quantites doivent etre positives.');
      return;
    }
    setError(null);
    const recipe = {
      title: title.trim(),
      category,
      difficulty,
      durationMin: durationNumber,
      servings: servingsNumber,
      image,
      ingredients: validIngredients,
      steps: validSteps,
    };
    if (current) {
      updateRecipe(current.id, recipe);
      navigation.goBack();
      return;
    }
    const created = addRecipe(recipe);
    Alert.alert('Recette', 'Recette creee.');
    navigation.navigate('RecipeDetail', { recipeId: created.id });
  };

  return (
    <AppLayout scrollable padded>
      <Text variant="title">
        {current ? 'Modifier la recette' : 'Nouvelle recette'}
      </Text>
      <Input label="Titre" value={title} onChangeText={setTitle} />
      <Text variant="caption" style={{ marginTop: theme.spacing.sm }}>
        Categorie
      </Text>
      <View style={styles.chips}>
        {categoryOptions.map((option) => (
          <Button
            key={option}
            title={option}
            size="sm"
            variant={category === option ? 'primary' : 'secondary'}
            onPress={() => setCategory(option)}
          />
        ))}
      </View>
      <Text variant="caption" style={{ marginTop: theme.spacing.sm }}>
        Difficulte
      </Text>
      <View style={styles.chips}>
        {(['facile', 'moyen', 'difficile'] as Difficulty[]).map((option) => (
          <Button
            key={option}
            title={option}
            size="sm"
            variant={difficulty === option ? 'primary' : 'secondary'}
            onPress={() => setDifficulty(option)}
          />
        ))}
      </View>
      <Input
        label="Duree (minutes)"
        value={duration}
        onChangeText={setDuration}
        keyboardType="numeric"
      />
      <Input
        label="Nombre de personnes"
        value={servings}
        onChangeText={setServings}
        keyboardType="numeric"
      />
      <PhotoPicker value={image || null} onChange={setImage} />

      <Text variant="subtitle" style={{ marginTop: theme.spacing.md }}>
        Ingredients
      </Text>
      {ingredients.map((ingredient, index) => (
        <View key={index} style={styles.row}>
          <View style={{ flex: 2 }}>
            <Input
              label="Nom"
              value={ingredient.name}
              onChangeText={(value) =>
                setIngredients((items) =>
                  items.map((item, itemIndex) =>
                    itemIndex === index ? { ...item, name: value } : item,
                  ),
                )
              }
            />
          </View>
          <View style={{ flex: 1 }}>
            <Input
              label="Quantite"
              value={String(ingredient.quantity)}
              keyboardType="numeric"
              onChangeText={(value) =>
                setIngredients((items) =>
                  items.map((item, itemIndex) =>
                    itemIndex === index
                      ? { ...item, quantity: Number(value) }
                      : item,
                  ),
                )
              }
            />
          </View>
          <View style={{ flex: 1 }}>
            <Input
              label="Unite"
              value={ingredient.unit}
              onChangeText={(value) =>
                setIngredients((items) =>
                  items.map((item, itemIndex) =>
                    itemIndex === index ? { ...item, unit: value } : item,
                  ),
                )
              }
            />
          </View>
        </View>
      ))}
      <View style={styles.chips}>
        <Button
          title="Ajouter un ingredient"
          variant="secondary"
          size="sm"
          onPress={() =>
            setIngredients((items) => [
              ...items,
              { name: '', quantity: 1, unit: '' },
            ])
          }
        />
        {ingredients.length > 1 ? (
          <Button
            title="Supprimer"
            variant="danger"
            size="sm"
            onPress={() =>
              setIngredients((items) => items.slice(0, -1))
            }
          />
        ) : null}
      </View>

      <Text variant="subtitle" style={{ marginTop: theme.spacing.md }}>
        Etapes
      </Text>
      {steps.map((step, index) => (
        <View key={index}>
          <Input
            label={`Etape ${index + 1}`}
            value={step}
            onChangeText={(value) =>
              setSteps((items) =>
                items.map((item, itemIndex) =>
                  itemIndex === index ? value : item,
                ),
              )
            }
          />
          {steps.length > 1 ? (
            <Button
              title="Supprimer cette etape"
              variant="danger"
              size="sm"
              onPress={() =>
                setSteps((items) => items.filter((_, itemIndex) => itemIndex !== index))
              }
            />
          ) : null}
        </View>
      ))}
      <Button
        title="Ajouter une etape"
        variant="secondary"
        size="sm"
        onPress={() => setSteps((items) => [...items, ''])}
      />
      {error ? (
        <Text variant="caption" color="error" style={{ marginTop: theme.spacing.sm }}>
          {error}
        </Text>
      ) : null}
      <Button
        title="Enregistrer"
        onPress={save}
        style={{ marginTop: theme.spacing.md }}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    gap: 6,
  },
});
