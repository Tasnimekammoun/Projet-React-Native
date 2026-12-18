import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DesignSystemTestScreen } from '@/screens/DesignSystemTestScreen';
import { ThemeProvider } from '@/theme/ThemeContext';

function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <DesignSystemTestScreen />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

export default App;
