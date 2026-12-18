import { Pressable, StyleSheet, View } from 'react-native';
import { Input, Text } from '@/components/atoms';
import { useTheme } from '@/theme/ThemeContext';

export interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Rechercher une recette...',
}: SearchBarProps): React.JSX.Element {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <Input
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        returnKeyType="search"
        autoCorrect={false}
        containerStyle={styles.inputContainer}
      />
      {value.length > 0 ? (
        <Pressable
          onPress={() => onChangeText('')}
          accessibilityRole="button"
          accessibilityLabel="Effacer la recherche"
          style={[
            styles.clearButton,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.spacing.sm,
              paddingHorizontal: theme.spacing.sm,
              marginLeft: theme.spacing.xs,
            },
          ]}
        >
          <Text variant="caption" color="textSecondary">
            Effacer
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  inputContainer: {
    flex: 1,
  },
  clearButton: {
    height: 42,
    justifyContent: 'center',
    borderWidth: 1,
  },
});
