import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuthStore } from '@/store/authStore';
import type {
  AuthStackParamList,
  MainTabParamList,
  RootStackParamList,
  DiscoverStackParamList,
  MyRecipesStackParamList,
  JournalStackParamList,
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
import { DiscoverScreen } from '@/screens/DiscoverScreen';
import { CategoryScreen } from '@/screens/CategoryScreen';
import { MyRecipesScreen } from '@/screens/MyRecipesScreen';
import { JournalEntryDetailScreen } from '@/screens/JournalEntryDetailScreen';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const Tabs = createBottomTabNavigator<MainTabParamList>();
const RootStack = createNativeStackNavigator<RootStackParamList>();
const DiscoverStack = createNativeStackNavigator<DiscoverStackParamList>();
const MyRecipesStack = createNativeStackNavigator<MyRecipesStackParamList>();
const JournalStack = createNativeStackNavigator<JournalStackParamList>();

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
        component={DiscoverNavigator}
        options={{ title: 'Decouvrir' }}
      />
      <Tabs.Screen
        name="MyRecipes"
        component={MyRecipesNavigator}
        options={{ title: 'Mes recettes' }}
      />
      <Tabs.Screen
        name="ShoppingList"
        component={ShoppingScreen}
        options={{ title: 'Courses' }}
      />
      <Tabs.Screen
        name="Journal"
        component={JournalNavigator}
        options={{ title: 'Carnet' }}
      />
    </Tabs.Navigator>
  );
}

function DiscoverNavigator(): React.JSX.Element {
  return (
    <DiscoverStack.Navigator>
      <DiscoverStack.Screen name="Discover" component={DiscoverScreen} />
      <DiscoverStack.Screen name="Category" component={CategoryScreen} />
      <DiscoverStack.Screen name="RecipeDetail" component={RecipeDetailScreen} />
    </DiscoverStack.Navigator>
  );
}

function MyRecipesNavigator(): React.JSX.Element {
  return (
    <MyRecipesStack.Navigator>
      <MyRecipesStack.Screen name="MyRecipes" component={MyRecipesScreen} />
      <MyRecipesStack.Screen name="RecipeDetail" component={RecipeDetailScreen} />
    </MyRecipesStack.Navigator>
  );
}

function JournalNavigator(): React.JSX.Element {
  return (
    <JournalStack.Navigator>
      <JournalStack.Screen name="Journal" component={JournalScreen} />
      <JournalStack.Screen name="NewEntry" component={JournalEntryScreen} />
      <JournalStack.Screen name="EntryDetail" component={JournalEntryDetailScreen} />
    </JournalStack.Navigator>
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
      <RootStack.Screen
        name="JournalEntryDetail"
        component={JournalEntryDetailScreen}
        options={{ title: 'Detail du carnet' }}
      />
      <RootStack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'Profil' }}
      />
    </RootStack.Navigator>
  );
}
