import { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import RNBootSplash from 'react-native-bootsplash';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from '@/navigation/RootNavigator';
import { useAuthStore } from '@/store/authStore';
import { useFavoritesStore } from '@/store/favoritesStore';
import { useJournalStore } from '@/store/journalStore';
import { useRecipesStore } from '@/store/recipesStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useShoppingStore } from '@/store/shoppingStore';
import { ThemeProvider } from '@/theme/ThemeContext';

function areAllStoresHydrated(): boolean {
  return (
    useAuthStore.persist.hasHydrated() &&
    useRecipesStore.persist.hasHydrated() &&
    useFavoritesStore.persist.hasHydrated() &&
    useShoppingStore.persist.hasHydrated() &&
    useJournalStore.persist.hasHydrated() &&
    useSettingsStore.persist.hasHydrated()
  );
}

function App(): React.JSX.Element {
  const [isReady, setIsReady] = useState<boolean>(areAllStoresHydrated);

  useEffect(() => {
    const checkHydration = () => {
      if (areAllStoresHydrated()) {
        setIsReady(true);
      }
    };

    const unsubscribers = [
      useAuthStore.persist.onFinishHydration(checkHydration),
      useRecipesStore.persist.onFinishHydration(checkHydration),
      useFavoritesStore.persist.onFinishHydration(checkHydration),
      useShoppingStore.persist.onFinishHydration(checkHydration),
      useJournalStore.persist.onFinishHydration(checkHydration),
      useSettingsStore.persist.onFinishHydration(checkHydration),
    ];

    checkHydration();

    return () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, []);

  useEffect(() => {
    if (isReady) {
      RNBootSplash.hide({ fade: true });
    }
  }, [isReady]);

  if (!isReady) {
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
