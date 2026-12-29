import { Image, Pressable, StyleSheet, View } from 'react-native';
import { Badge, Text, type BadgeVariant } from '@/components/atoms';
import { useTheme } from '@/theme/ThemeContext';
import type { Difficulty, Recipe } from '@/types';
import { CATEGORY_LABELS } from '@/utils/categories';

export interface RecipeCardProps {
  recipe: Recipe;
  onPress?: (recipe: Recipe) => void;
}

const difficultyVariantMap: Record<Difficulty, BadgeVariant> = {
  facile: 'success',
  moyen: 'primary',
  difficile: 'error',
};

export function RecipeCard({
  recipe,
  onPress,
}: RecipeCardProps): React.JSX.Element {
  const { theme } = useTheme();
  const hasImage = recipe.image.trim().length > 0;

  return (
    <Pressable
      onPress={onPress ? () => onPress(recipe) : undefined}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.border,
          marginBottom: theme.spacing.md,
          opacity: pressed && onPress ? 0.92 : 1,
        },
      ]}
    >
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
        <Text
          variant="caption"
          color="primary"
          style={[styles.category, { marginBottom: theme.spacing.xs }]}
        >
          {CATEGORY_LABELS[recipe.category]}
        </Text>
        <Text variant="subtitle" numberOfLines={2}>
          {recipe.title}
        </Text>
        <View style={[styles.metaRow, { marginTop: theme.spacing.sm + 2 }]}>
          <Text variant="caption" color="textSecondary">
            {recipe.durationMin} min · {recipe.servings} pers.
          </Text>
          <Badge
            label={recipe.difficulty}
            variant={difficultyVariantMap[recipe.difficulty]}
          />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  image: {
    width: '100%',
    height: 175,
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  category: {
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
