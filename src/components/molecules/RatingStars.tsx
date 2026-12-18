import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/atoms';
import { useTheme } from '@/theme/ThemeContext';

export type StarRating = 1 | 2 | 3 | 4 | 5;

export interface RatingStarsProps {
  rating: number;
  onChange?: (rating: StarRating) => void;
  size?: number;
}

const STARS: readonly StarRating[] = [1, 2, 3, 4, 5];

export function RatingStars({
  rating,
  onChange,
  size = 24,
}: RatingStarsProps): React.JSX.Element {
  const { theme } = useTheme();
  const isInteractive = onChange !== undefined;

  return (
    <View style={styles.container}>
      {STARS.map((star) => {
        const isFilled = star <= rating;
        const starText = (
          <Text
            style={{
              fontSize: size,
              lineHeight: size + 4,
              color: isFilled ? theme.colors.primary : theme.colors.border,
              marginRight: theme.spacing.xs,
            }}
          >
            {isFilled ? '★' : '☆'}
          </Text>
        );

        if (!isInteractive) {
          return <View key={star}>{starText}</View>;
        }

        return (
          <Pressable
            key={star}
            onPress={() => onChange(star)}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={`Noter ${star} sur 5`}
          >
            {starText}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
