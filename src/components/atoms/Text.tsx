import type { TextProps as RNTextProps } from 'react-native';
import { Text as RNText } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import type { ThemeColors } from '@/theme/colors';

export type TextVariant = 'title' | 'subtitle' | 'body' | 'caption';

export interface TextProps extends RNTextProps {
  variant?: TextVariant;
  color?: keyof ThemeColors;
}

export function Text({
  variant = 'body',
  color = 'text',
  style,
  children,
  ...rest
}: TextProps): React.JSX.Element {
  const { theme } = useTheme();
  const variantStyle = theme.typography[variant];

  return (
    <RNText
      style={[
        variantStyle,
        { color: theme.colors[color] },
        style,
      ]}
      {...rest}
    >
      {children}
    </RNText>
  );
}
