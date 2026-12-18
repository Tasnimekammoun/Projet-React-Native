import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';
import { useColorScheme } from 'react-native';
import { darkTheme, lightTheme, type Theme } from './index';

type ThemeContextValue = {
  theme: Theme;
  isDark: boolean;
  toggleTheme: () => void;
};

let inMemoryThemePreference: boolean | null = null;

// TODO: brancher sur store/storage.ts (MMKV) quand D1 est mergé
function loadThemePreference(): boolean | null {
  return inMemoryThemePreference;
}

function saveThemePreference(isDark: boolean): void {
  inMemoryThemePreference = isDark;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: PropsWithChildren): React.JSX.Element {
  const systemColorScheme = useColorScheme();
  const [isDark, setIsDark] = useState(
    () => loadThemePreference() ?? systemColorScheme === 'dark',
  );

  useEffect(() => {
    saveThemePreference(isDark);
  }, [isDark]);

  const toggleTheme = useCallback(() => {
    setIsDark((currentIsDark) => !currentIsDark);
  }, []);

  const value = useMemo(
    () => ({
      theme: isDark ? darkTheme : lightTheme,
      isDark,
      toggleTheme,
    }),
    [isDark, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);

  if (context === undefined) {
    throw new Error('useTheme doit être utilisé à l’intérieur de ThemeProvider.');
  }

  return context;
}
