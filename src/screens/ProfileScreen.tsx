import { useMemo } from 'react';
import { StyleSheet, Switch, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { Button, Text } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import type { RootStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/authStore';
import { useFavoritesStore } from '@/store/favoritesStore';
import {
  selectAverageJournalRating,
  useJournalStore,
} from '@/store/journalStore';
import { selectPersonalRecipes, useRecipesStore } from '@/store/recipesStore';
import { useSettingsStore } from '@/store/settingsStore';
import {
  selectShoppingCounts,
  useShoppingStore,
} from '@/store/shoppingStore';
import { useTheme } from '@/theme/ThemeContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

export function ProfileScreen(_props: Props): React.JSX.Element {
  const { theme, isDark, toggleTheme } = useTheme();
  const { user, logout } = useAuthStore(
    useShallow((state) => ({
      user: state.session,
      logout: state.logout,
    })),
  );
  const favoritesByUser = useFavoritesStore((state) => state.favoritesByUser);
  const personalByUser = useRecipesStore((state) => state.personalByUser);
  const entriesByUser = useJournalStore((state) => state.entriesByUser);
  const itemsByUser = useShoppingStore((state) => state.itemsByUser);
  const { simulateErrors, toggleSimulateErrors } = useSettingsStore(
    useShallow((state) => ({
      simulateErrors: state.simulateErrors,
      toggleSimulateErrors: state.toggleSimulateErrors,
    })),
  );

  const favoriteCount = useMemo(
    () => (user ? (favoritesByUser[user.id] ?? []).length : 0),
    [favoritesByUser, user],
  );
  const createdCount = useMemo(
    () => selectPersonalRecipes(personalByUser, user?.id).length,
    [personalByUser, user],
  );
  const journalEntries = useMemo(
    () => (user ? (entriesByUser[user.id] ?? []) : []),
    [entriesByUser, user],
  );
  const averageRating = useMemo(
    () => selectAverageJournalRating(journalEntries),
    [journalEntries],
  );
  const shoppingCounts = useMemo(
    () => selectShoppingCounts(user ? (itemsByUser[user.id] ?? []) : []),
    [itemsByUser, user],
  );

  return (
    <AppLayout scrollable padded>
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.border,
          },
        ]}
      >
        <Text variant="title">{user?.name ?? 'Utilisateur'}</Text>
        <Text
          variant="body"
          color="textSecondary"
          style={{ marginTop: theme.spacing.xs }}
        >
          {user?.email ?? ''}
        </Text>
      </View>

      <Text
        variant="subtitle"
        style={{ marginTop: theme.spacing.lg, marginBottom: theme.spacing.sm }}
      >
        Statistiques
      </Text>
      <View style={styles.statsGrid}>
        <View
          style={[
            styles.statCard,
            {
              backgroundColor: theme.colors.card,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Text variant="title" color="primary">
            {favoriteCount}
          </Text>
          <Text variant="caption" color="textSecondary">
            Favoris
          </Text>
        </View>
        <View
          style={[
            styles.statCard,
            {
              backgroundColor: theme.colors.card,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Text variant="title" color="primary">
            {createdCount}
          </Text>
          <Text variant="caption" color="textSecondary">
            Recettes créées
          </Text>
        </View>
        <View
          style={[
            styles.statCard,
            {
              backgroundColor: theme.colors.card,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Text variant="title" color="primary">
            {journalEntries.length}
          </Text>
          <Text variant="caption" color="textSecondary">
            Plats réalisés
          </Text>
        </View>
        <View
          style={[
            styles.statCard,
            {
              backgroundColor: theme.colors.card,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Text variant="title" color="primary">
            {journalEntries.length > 0 ? `${averageRating.toFixed(1)}/5` : '—'}
          </Text>
          <Text variant="caption" color="textSecondary">
            Note moyenne
          </Text>
        </View>
      </View>
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.border,
            marginTop: theme.spacing.sm,
          },
        ]}
      >
        <Text variant="body">
          Courses : {shoppingCounts.boughtCount} / {shoppingCounts.totalCount}{' '}
          articles achetés
        </Text>
      </View>

      <Text
        variant="subtitle"
        style={{ marginTop: theme.spacing.lg, marginBottom: theme.spacing.sm }}
      >
        Préférences
      </Text>
      <View
        style={[
          styles.card,
          styles.settingRow,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.border,
          },
        ]}
      >
        <View style={styles.settingText}>
          <Text variant="body">Thème sombre</Text>
          <Text variant="caption" color="textSecondary">
            Actuellement : {isDark ? 'sombre' : 'clair'} (persisté localement)
          </Text>
        </View>
        <Switch
          value={isDark}
          onValueChange={toggleTheme}
          trackColor={{
            false: theme.colors.border,
            true: theme.colors.primary,
          }}
          accessibilityLabel="Activer ou désactiver le thème sombre"
        />
      </View>

      <Text
        variant="subtitle"
        style={{ marginTop: theme.spacing.lg, marginBottom: theme.spacing.sm }}
      >
        Développement
      </Text>
      <View
        style={[
          styles.card,
          styles.settingRow,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.border,
          },
        ]}
      >
        <View style={styles.settingText}>
          <Text variant="body">Simuler des erreurs</Text>
          <Text variant="caption" color="textSecondary">
            Fait échouer 1 requête sur 3 pour tester le bouton Réessayer
          </Text>
        </View>
        <Switch
          value={simulateErrors}
          onValueChange={toggleSimulateErrors}
          trackColor={{
            false: theme.colors.border,
            true: theme.colors.error,
          }}
          accessibilityLabel="Simuler des erreurs réseau"
        />
      </View>

      <Button
        title="Se déconnecter"
        variant="danger"
        onPress={logout}
        style={{ marginTop: theme.spacing.xl }}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    width: '48%',
    flexGrow: 1,
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    gap: 4,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  settingText: {
    flex: 1,
    gap: 2,
  },
});
