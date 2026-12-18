import { StyleSheet, View } from 'react-native';
import { Button, Text } from '@/components/atoms';
import { useTheme } from '@/theme/ThemeContext';

export interface HeaderProps {
  title: string;
  onProfilePress?: () => void;
  profileLabel?: string;
}

export function Header({
  title,
  onProfilePress,
  profileLabel = 'Profil',
}: HeaderProps): React.JSX.Element {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.card,
          borderBottomColor: theme.colors.border,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.sm + 4,
        },
      ]}
    >
      <Text variant="subtitle" numberOfLines={1} style={styles.title}>
        {title}
      </Text>
      {onProfilePress ? (
        <Button
          title={profileLabel}
          variant="secondary"
          size="sm"
          onPress={onProfilePress}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    elevation: 1,
  },
  title: {
    flex: 1,
    fontWeight: '700',
    marginRight: 12,
  },
});
