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
import { appStorage } from '@/store/storage';

type ThemeContextValue = {
  theme: Theme;
  isDark: boolean;
  toggleTheme: () => void;
};

function loadThemePreference(): boolean | null {
  const value = appStorage.getString('cooknote-theme');
  return value === null || value === undefined
    ? null
    : value === 'dark';
}

function saveThemePreference(isDark: boolean): void {
  appStorage.set('cooknote-theme', isDark ? 'dark' : 'light');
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
