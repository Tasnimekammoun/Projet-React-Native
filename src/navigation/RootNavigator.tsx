import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text } from '@/components/atoms';
import { useAuthStore } from '@/store/authStore';
import { useTheme } from '@/theme/ThemeContext';
import type {
  AuthStackParamList,
  DiscoverStackParamList,
  JournalStackParamList,
  MainTabParamList,
  MyRecipesStackParamList,
  RootStackParamList,
} from './types';
import { LoginScreen, RegisterScreen } from '@/screens/AuthScreens';
import { CategoryScreen } from '@/screens/CategoryScreen';
import { DesignSystemTestScreen } from '@/screens/DesignSystemTestScreen';
import { DiscoverScreen } from '@/screens/DiscoverScreen';
import { JournalEntryDetailScreen } from '@/screens/JournalEntryDetailScreen';
import { JournalEntryScreen } from '@/screens/JournalEntryScreen';
import { JournalScreen } from '@/screens/JournalScreen';
import { MyRecipesScreen } from '@/screens/MyRecipesScreen';
import { ProfileScreen } from '@/screens/ProfileScreen';
import { RecipeDetailScreen } from '@/screens/RecipeDetailScreen';
import { RecipeFormScreen } from '@/screens/RecipeFormScreen';
import { ScanQRScreen } from '@/screens/ScanQRScreen';
import { ShoppingScreen } from '@/screens/ShoppingScreen';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const DiscoverStack = createNativeStackNavigator<DiscoverStackParamList>();
const MyRecipesStack = createNativeStackNavigator<MyRecipesStackParamList>();
const JournalStack = createNativeStackNavigator<JournalStackParamList>();
const Tabs = createBottomTabNavigator<MainTabParamList>();
const RootStack = createNativeStackNavigator<RootStackParamList>();

function AuthNavigator(): React.JSX.Element {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

function DiscoverNavigator(): React.JSX.Element {
  const { theme } = useTheme();
  return (
    <DiscoverStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.card },
        headerTintColor: theme.colors.text,
      }}
    >
      <DiscoverStack.Screen
        name="DiscoverHome"
        component={DiscoverScreen}
        options={{ headerShown: false }}
      />
      <DiscoverStack.Screen
        name="Category"
        component={CategoryScreen}
        options={({ route }) => ({ title: route.params.title })}
      />
      <DiscoverStack.Screen
        name="RecipeDetail"
        component={RecipeDetailScreen}
        options={{ title: 'Détail recette' }}
      />
      <DiscoverStack.Screen
        name="RecipeForm"
        component={RecipeFormScreen}
        options={{ title: 'Recette' }}
      />
    </DiscoverStack.Navigator>
  );
}

function MyRecipesNavigator(): React.JSX.Element {
  const { theme } = useTheme();
  return (
    <MyRecipesStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.card },
        headerTintColor: theme.colors.text,
      }}
    >
      <MyRecipesStack.Screen
        name="MyRecipesHome"
        component={MyRecipesScreen}
        options={{ headerShown: false }}
      />
      <MyRecipesStack.Screen
        name="RecipeForm"
        component={RecipeFormScreen}
        options={({ route }) => ({
          title: route.params?.recipeId
            ? 'Modifier la recette'
            : 'Nouvelle recette',
        })}
      />
      <MyRecipesStack.Screen
        name="RecipeDetail"
        component={RecipeDetailScreen}
        options={{ title: 'Détail recette' }}
      />
    </MyRecipesStack.Navigator>
  );
}

function JournalNavigator(): React.JSX.Element {
  const { theme } = useTheme();
  return (
    <JournalStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.card },
        headerTintColor: theme.colors.text,
      }}
    >
      <JournalStack.Screen
        name="Journal"
        component={JournalScreen}
        options={{ headerShown: false }}
      />
      <JournalStack.Screen
        name="NewEntry"
        component={JournalEntryScreen}
        options={{ title: 'Nouvelle entrée' }}
      />
      <JournalStack.Screen
        name="EntryDetail"
        component={JournalEntryDetailScreen}
        options={{ title: 'Détail entrée' }}
      />
    </JournalStack.Navigator>
  );
}

function TabIcon({
  symbol,
  focused,
}: {
  symbol: string;
  focused: boolean;
}): React.JSX.Element {
  return (
    <Text style={{ fontSize: 18, opacity: focused ? 1 : 0.6 }}>{symbol}</Text>
  );
}

function MainTabs(): React.JSX.Element {
  const { theme } = useTheme();
  return (
    <Tabs.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.colors.card,
          borderTopColor: theme.colors.border,
        },
      }}
    >
      <Tabs.Screen
        name="DiscoverTab"
        component={DiscoverNavigator}
        options={{
          title: 'Découvrir',
          tabBarIcon: ({ focused }) => (
            <TabIcon symbol="🔍" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="MyRecipesTab"
        component={MyRecipesNavigator}
        options={{
          title: 'Mes recettes',
          tabBarIcon: ({ focused }) => (
            <TabIcon symbol="📖" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="ShoppingList"
        component={ShoppingScreen}
        options={{
          title: 'Courses',
          tabBarIcon: ({ focused }) => (
            <TabIcon symbol="🛒" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="Journal"
        component={JournalNavigator}
        options={{
          title: 'Carnet',
          tabBarIcon: ({ focused }) => (
            <TabIcon symbol="📓" focused={focused} />
          ),
        }}
      />
    </Tabs.Navigator>
  );
}

export function RootNavigator(): React.JSX.Element {
  const { theme } = useTheme();
  const session = useAuthStore((state) => state.session);
  return (
    <RootStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.card },
        headerTintColor: theme.colors.text,
      }}
    >
      {session ? (
        <>
          <RootStack.Screen
            name="MainTabs"
            component={MainTabs}
            options={{ headerShown: false }}
          />
          <RootStack.Screen
            name="Profile"
            component={ProfileScreen}
            options={{ title: 'Profil' }}
          />
          <RootStack.Screen
            name="RecipeDetail"
            component={RecipeDetailScreen}
            options={{ title: 'Détail recette' }}
          />
          <RootStack.Screen
            name="RecipeForm"
            component={RecipeFormScreen}
            options={{ title: 'Recette' }}
          />
          <RootStack.Screen
            name="JournalEntryForm"
            component={JournalEntryScreen}
            options={{ title: 'Entrée du carnet' }}
          />
          <RootStack.Screen
            name="JournalEntryDetail"
            component={JournalEntryDetailScreen}
            options={{ title: 'Détail entrée' }}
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
        </>
      ) : (
        <RootStack.Screen
          name="Auth"
          component={AuthNavigator}
          options={{ headerShown: false }}
        />
      )}
    </RootStack.Navigator>
  );
}
