import { Alert, SectionList, StyleSheet, View } from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { Button, Text } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import type { MainTabParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/authStore';
import { useShoppingStore } from '@/store/shoppingStore';
import { useTheme } from '@/theme/ThemeContext';

type Props = BottomTabScreenProps<MainTabParamList, 'ShoppingList'>;

export function ShoppingScreen(_props: Props): React.JSX.Element {
  const { theme } = useTheme();
  const userId = useAuthStore((state) => state.session?.id);
  const items = useShoppingStore((state) =>
    userId ? state.itemsByUser[userId] ?? [] : [],
  );
  const { toggleItem, removeChecked, clearAll } = useShoppingStore();
  const boughtCount = items.filter((item) => item.checked).length;
  const sections = Array.from(
    items.reduce((map, item) => {
      const current = map.get(item.recipeTitle) ?? [];
      current.push(item);
      map.set(item.recipeTitle, current);
      return map;
    }, new Map<string, typeof items>()),
    ([title, data]) => ({ title, data }),
  );

  return (
    <AppLayout padded>
      <Text variant="title">Courses</Text>
      <Text
        variant="caption"
        style={{ marginVertical: theme.spacing.sm }}
      >
        {boughtCount} / {items.length} articles achetes
      </Text>
      {sections.length === 0 ? (
        <Text variant="body" style={{ marginTop: theme.spacing.lg }}>
          Votre liste de courses est vide.
        </Text>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderSectionHeader={({ section }) => (
            <Text variant="subtitle" style={{ marginTop: theme.spacing.md }}>
              {section.title}
            </Text>
          )}
          renderItem={({ item }) => (
            <View style={styles.itemRow}>
              <Button
                title={item.checked ? 'Decoche' : 'Coche'}
                variant={item.checked ? 'secondary' : 'primary'}
                size="sm"
                onPress={() => toggleItem(item.id)}
              />
              <Text
                variant="body"
                style={[
                  { flex: 1, color: item.checked ? theme.colors.textSecondary : theme.colors.text },
                ]}
              >
                {item.name} - {item.quantity} {item.unit}
              </Text>
            </View>
          )}
          ListFooterComponent={
            <View style={{ gap: 8, marginTop: theme.spacing.lg }}>
              <Button
                title="Supprimer les coches"
                variant="secondary"
                onPress={removeChecked}
              />
              <Button
                title="Tout vider"
                variant="danger"
                onPress={() =>
                  Alert.alert('Liste de courses', 'Vider toute la liste ?', [
                    { text: 'Annuler', style: 'cancel' },
                    { text: 'Vider', style: 'destructive', onPress: clearAll },
                  ])
                }
              />
            </View>
          }
        />
      )}
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
});
