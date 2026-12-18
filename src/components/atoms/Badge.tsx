import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { Text } from './Text';

export type BadgeVariant = 'default' | 'primary' | 'success' | 'error';

export interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  style?: StyleProp<ViewStyle>;
}

export function Badge({
  label,
  variant = 'default',
  style,
}: BadgeProps): React.JSX.Element {
  const { theme } = useTheme();

  const backgroundColor =
    variant === 'primary'
      ? theme.colors.primary
      : variant === 'success'
        ? theme.colors.success
        : variant === 'error'
          ? theme.colors.error
          : theme.colors.surface;

  const textColor =
    variant === 'default' ? theme.colors.textSecondary : theme.colors.primaryText;

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor,
          borderColor:
            variant === 'default' ? theme.colors.border : 'transparent',
        },
        style,
      ]}
    >
      <Text variant="caption" style={[styles.text, { color: textColor }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  text: {
    fontWeight: '600',
    textTransform: 'capitalize',
  },
});
