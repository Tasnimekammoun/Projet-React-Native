import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuthStore } from '@/store/authStore';
import type {
  AuthStackParamList,
  MainTabParamList,
  RootStackParamList,
} from './types';
import { LoginScreen, RegisterScreen } from '@/screens/AuthScreens';
import { ShoppingScreen } from '@/screens/ShoppingScreen';
import { JournalScreen } from '@/screens/JournalScreen';
import { ProfileScreen } from '@/screens/ProfileScreen';
import { RecipeDetailScreen } from '@/screens/RecipeDetailScreen';
import { RecipeFormScreen } from '@/screens/RecipeFormScreen';
import { JournalEntryScreen } from '@/screens/JournalEntryScreen';
import { ScanQRScreen } from '@/screens/ScanQRScreen';
import { DesignSystemTestScreen } from '@/screens/DesignSystemTestScreen';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const Tabs = createBottomTabNavigator<MainTabParamList>();
const RootStack = createNativeStackNavigator<RootStackParamList>();

function AuthNavigator(): React.JSX.Element {
  return (
    <AuthStack.Navigator>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

function MainTabs(): React.JSX.Element {
  return (
    <Tabs.Navigator>
      <Tabs.Screen
        name="Recipes"
        component={DesignSystemTestScreen}
        options={{ title: 'Decouvrir' }}
      />
      <Tabs.Screen
        name="ShoppingList"
        component={ShoppingScreen}
        options={{ title: 'Courses' }}
      />
      <Tabs.Screen
        name="Journal"
        component={JournalScreen}
        options={{ title: 'Carnet' }}
      />
      <Tabs.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'Profil' }}
      />
    </Tabs.Navigator>
  );
}

export function RootNavigator(): React.JSX.Element {
  const session = useAuthStore((state) => state.session);
  return (
    <RootStack.Navigator>
      {session ? (
        <RootStack.Screen
          name="MainTabs"
          component={MainTabs}
          options={{ headerShown: false }}
        />
      ) : (
        <RootStack.Screen
          name="Auth"
          component={AuthNavigator}
          options={{ headerShown: false }}
        />
      )}
      <RootStack.Screen
        name="RecipeDetail"
        component={RecipeDetailScreen}
        options={{ title: 'Detail recette' }}
      />
      <RootStack.Screen
        name="RecipeForm"
        component={RecipeFormScreen}
        options={{ title: 'Recette' }}
      />
      <RootStack.Screen
        name="JournalEntryForm"
        component={JournalEntryScreen}
        options={{ title: 'Entree du carnet' }}
      />
      <RootStack.Screen
        name="CameraCapture"
        component={ScanQRScreen}
        options={{ title: 'Scanner QR', presentation: 'modal' }}
      />
      <RootStack.Screen
        name="DesignSystemTest"
        component={DesignSystemTestScreen}
        options={{ title: 'Design system' }}
      />
    </RootStack.Navigator>
  );
}
