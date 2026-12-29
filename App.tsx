import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import RNBootSplash from 'react-native-bootsplash';
import { ThemeProvider } from '@/theme/ThemeContext';
import { RootNavigator } from '@/navigation/RootNavigator';
import { useAuthStore } from '@/store/authStore';
import { useFavoritesStore } from '@/store/favoritesStore';
import { useShoppingStore } from '@/store/shoppingStore';
import { useJournalStore } from '@/store/journalStore';
import { useRecipesStore } from '@/store/recipesStore';
import { useEffect } from 'react';

function App(): React.JSX.Element {
  const authHydrated = useAuthStore((state) => state.hasHydrated);
  const favoritesHydrated = useFavoritesStore((state) => state.hasHydrated);
  const shoppingHydrated = useShoppingStore((state) => state.hasHydrated);
  const journalHydrated = useJournalStore((state) => state.hasHydrated);
  const recipesHydrated = useRecipesStore((state) => state.hasHydrated);
  const hasHydrated =
    authHydrated &&
    favoritesHydrated &&
    shoppingHydrated &&
    journalHydrated &&
    recipesHydrated;

  useEffect(() => {
    if (hasHydrated) {
      RNBootSplash.hide({ fade: true });
    }
  }, [hasHydrated]);

  if (!hasHydrated) {
    return <></>;
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <NavigationContainer>
          <RootNavigator />
        </NavigationContainer>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

export default App;
