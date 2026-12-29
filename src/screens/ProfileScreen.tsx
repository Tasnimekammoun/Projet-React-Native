import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { View } from 'react-native';
import { Button, Text } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import type { RootStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/authStore';
import { useFavoritesStore } from '@/store/favoritesStore';
import { useRecipesStore } from '@/store/recipesStore';
import { useJournalStore, selectAverageJournalRating } from '@/store/journalStore';
import { useTheme } from '@/theme/ThemeContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

export function ProfileScreen(_props: Props): React.JSX.Element {
  const { theme, isDark, toggleTheme } = useTheme();
  const user = useAuthStore((state) => state.session);
  const logout = useAuthStore((state) => state.logout);
  const favorites = useFavoritesStore((state) =>
    user ? state.favoritesByUser[user.id] ?? [] : [],
  );
  const created = useRecipesStore((state) =>
    user ? state.personalByUser[user.id] ?? [] : [],
  );
  const entries = useJournalStore((state) =>
    user ? state.entriesByUser[user.id] ?? [] : [],
  );

  return (
    <AppLayout scrollable padded>
      <Text variant="title">Profil</Text>
      <Text variant="subtitle" style={{ marginTop: theme.spacing.md }}>
        {user?.name ?? 'Utilisateur'}
      </Text>
      <Text variant="body" color="textSecondary">
        {user?.email ?? ''}
      </Text>
      <View style={{ marginTop: theme.spacing.lg, gap: 8 }}>
        <Text variant="body">Favoris: {favorites.length}</Text>
        <Text variant="body">Recettes creees: {created.length}</Text>
        <Text variant="body">Plats realises: {entries.length}</Text>
        <Text variant="body">
          Note moyenne carnet: {selectAverageJournalRating(entries).toFixed(1)} / 5
        </Text>
      </View>
      <Button
        title={isDark ? 'Passer en theme clair' : 'Passer en theme sombre'}
        variant="secondary"
        onPress={toggleTheme}
        style={{ marginTop: theme.spacing.lg }}
      />
      <Button
        title="Se deconnecter"
        variant="danger"
        onPress={logout}
        style={{ marginTop: theme.spacing.sm }}
      />
    </AppLayout>
  );
}
