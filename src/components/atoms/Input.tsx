import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { Text } from './Text';

export interface InputProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  error?: string | null;
  isPassword?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: TextInputProps['style'];
}

export function Input({
  label,
  error,
  isPassword = false,
  containerStyle,
  inputStyle,
  secureTextEntry,
  ...rest
}: InputProps): React.JSX.Element {
  const { theme } = useTheme();
  const [isHidden, setIsHidden] = useState(isPassword);

  const shouldHideText = isPassword ? isHidden : secureTextEntry;

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? (
        <Text
          variant="caption"
          style={[styles.label, { marginBottom: theme.spacing.xs }]}
        >
          {label}
        </Text>
      ) : null}

      <View
        style={[
          styles.inputWrapper,
          {
            backgroundColor: theme.colors.surface,
            borderColor: error ? theme.colors.error : theme.colors.border,
            borderRadius: theme.spacing.sm,
            paddingHorizontal: theme.spacing.md,
          },
        ]}
      >
        <TextInput
          placeholderTextColor={theme.colors.textSecondary}
          secureTextEntry={shouldHideText}
          style={[
            styles.input,
            theme.typography.body,
            { color: theme.colors.text, paddingVertical: theme.spacing.sm + 2 },
            inputStyle,
          ]}
          {...rest}
        />

        {isPassword ? (
          <Pressable
            onPress={() => setIsHidden((prev) => !prev)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={
              isHidden
                ? 'Afficher le mot de passe'
                : 'Masquer le mot de passe'
            }
          >
            <Text variant="caption" color="primary" style={styles.toggleText}>
              {isHidden ? 'Afficher' : 'Masquer'}
            </Text>
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <Text
          variant="caption"
          color="error"
          style={{ marginTop: theme.spacing.xs }}
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  label: {
    fontWeight: '600',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  input: {
    flex: 1,
  },
  toggleText: {
    fontWeight: '600',
    marginLeft: 8,
  },
});
