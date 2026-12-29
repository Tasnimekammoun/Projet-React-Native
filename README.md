# CookNote

Application mobile **100 % locale** (sans backend ni appel réseau API) permettant aux étudiants de parcourir un catalogue de recettes, créer leurs propres recettes, gérer leurs favoris, générer leur liste de courses et tenir un carnet culinaire avec photos et scan QR.

## Type de projet

- **React Native CLI 0.89.1** (sans Expo — bonifié au barème)
- **TypeScript strict** (`strict: true`, `noUncheckedIndexedAccess: true`, alias `@/` vers `src/`)
- **Gestion d'état** : Zustand 5 + middleware `persist` + adaptateur `react-native-mmkv`
- **Thème** : Context API (`ThemeContext` + `useTheme`) clair / sombre persisté dans MMKV
- **Natif** : `react-native-vision-camera`, `react-native-image-picker`, `react-native-fs`, `react-native-bootsplash`, `react-native-quick-crypto`
- **Cibles** : Android & iOS

## Choix de navigation

**React Navigation** (`@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs`) est choisi pour ses navigateurs natifs, son typage complet des routes via `ParamList` / `NativeStackScreenProps` et la prise en charge native des modales et stacks imbriqués.

- **Flux public** (`AuthStack`) : `Login` et `Register`.
- **Flux privé** (`MainTabs`, 4 onglets) :
  - **Découvrir** (`DiscoverStack`) : `DiscoverHome` → `Category` → `RecipeDetail` (et `RecipeForm`)
  - **Mes recettes** (`MyRecipesStack`) : `MyRecipesHome` (segments Favoris / Créées par moi) → `RecipeForm` / `RecipeDetail`
  - **Courses** : `ShoppingScreen` (`SectionList` groupée par recette + compteur dérivé)
  - **Carnet** : `JournalScreen`
- **Écrans partagés & modales** (`RootStack`) : `Profile` (ouvert depuis le header), `CameraCapture` (`presentation: 'modal'` pour le scan QR `cooknote://recipe/{id}`), `RecipeDetail`, `RecipeForm`, `JournalEntryForm`.

## Architecture

```text
src/
├── components/
│   ├── atoms/        # Badge, Button, Input, Text
│   ├── molecules/    # RatingStars, RecipeCard, SearchBar
│   ├── organisms/    # Header, RecipeList
│   ├── templates/    # AppLayout
│   └── PhotoPicker.tsx
├── hooks/            # useDebounce
├── navigation/       # RootNavigator, types.ts
├── repositories/     # recipeRepository.ts (Promises, délai 300–800 ms, erreur typée, mode erreur 1/3)
├── screens/          # Discover, Category, MyRecipes, RecipeDetail, RecipeForm, Shopping, Journal, JournalEntry, ScanQR, Profile, AuthScreens
├── store/            # storage.ts, authStore, recipesStore, favoritesStore, shoppingStore, journalStore, settingsStore
├── theme/            # colors.ts, spacing.ts, typography.ts, ThemeContext.tsx
├── types/            # Recipe, Ingredient, Category, Difficulty, User, ShoppingItem, JournalEntry
└── utils/            # categories.ts, guards.ts, scaleQuantity.ts, searchRecipes.ts, validators.ts
```

Les écrans n'accèdent **jamais** directement à `assets/data/recipes.json` ni à MMKV : ils passent par les stores Zustand, qui passent par `recipeRepository` ou le middleware `persist`.

## Installation

Prérequis : Node.js ≥ 22.11, JDK 17, Android SDK (`ANDROID_HOME` configuré).

```sh
cd CookNote
npm install
```

Sur macOS pour iOS :

```sh
cd ios && bundle exec pod install && cd ..
```

## Lancement

```sh
# Démarrer Metro
npm start

# Lancer sur Android (émulateur ou téléphone)
npm run android

# Lancer sur iOS
npm run ios
```

## Vérifications qualité & tests

```sh
# Vérification TypeScript stricte
npx tsc --noEmit

# Tests unitaires (scaleQuantity, validators, guards, recipeRepository, stores)
npm test
```

## Générer l'APK Android (release)

```sh
cd android
./gradlew assembleRelease
```

L'APK généré se trouve dans `android/app/build/outputs/apk/release/app-release.apk`.

## Captures d'écran

Ajoutez ici les captures Android / iOS de l'application :
- Connexion / Inscription
- Découvrir (recette du jour, recherche, filtres, grille des catégories)
- Catégorie & Détail recette (sélecteur de personnes, favoris, ajout courses)
- Mes recettes (Favoris / Créées par moi) & Formulaire
- Liste de courses (`SectionList`)
- Carnet culinaire & Scan QR
- Profil (statistiques, thème clair/sombre, mode « Simuler des erreurs »)

## Répartition des tâches

Binôme : **Étudiante A (Tasnime)** & **Amina**

### Jour 1 (ensemble)
- `A1`, `A2`, `A3`, `A4`, `A5`, `A6`, `A7`, `C1`, `E5 (partie)`

### Étudiante A (Tasnime)
- **Semaine 1 — Design system & utilitaires** :
  - `B1` Thème clair/sombre, espacements, typographie (`src/theme/`)
  - `B2` `ThemeContext` + `useTheme` persisté dans MMKV
  - `B3` 4 atomes (`Button`, `Text`, `Input`, `Badge`)
  - `B4` 3 molécules (`SearchBar`, `RecipeCard`, `RatingStars`)
  - `B5` 2 organismes (`Header`, `RecipeList` avec chargement/vide/erreur + Réessayer)
  - `B6` Template `AppLayout`
  - `C7` Utilitaires `scaleQuantity.ts` et `validators.ts`
  - `C2` Catalogue JSON `assets/data/recipes.json` (30 recettes, 5 catégories)
- **Semaine 2 — Catalogue, Découvrir, Détail, Mes recettes** :
  - `C3` Garde de type `isRecipe` (`src/utils/guards.ts`)
  - `C5` Erreur typée `RecipeNotFoundError`
  - `C4` `recipeRepository.ts` (`getAll`, `getById`, `getByCategory`, `search`, `getRandom`, délai 300–800 ms)
  - `C6` Mode « Simuler des erreurs » (1 requête sur 3, contrôlé par `useSettingsStore`)
  - `D3` `useRecipesStore` (catalogue, recettes perso CRUD séparées par utilisateur, actions async + retry)
  - `F3` Écran Découvrir (recette du jour + « Une autre », grille 2 colonnes, recherche debouncée 400 ms via `useDebounce`, filtres difficulté & durée)
  - `F4` Écran Catégorie (`RecipeList`)
  - `F5` Écran Détail recette (sélecteur 1–8 personnes, ❤️ favori, ajout liste de courses, modifier si perso)
  - `F6` Écran Mes recettes (segments Favoris / Créées par moi, suppression avec `Alert` de confirmation)
- **Semaine 3 — Profil, identité visuelle, qualité** :
  - `F10` Écran Profil (stats dérivées, thème clair/sombre, réglage « Simuler des erreurs », déconnexion)
  - `G1` Icône personnalisée Android adaptative et iOS
  - `G2` Bootsplash natif `react-native-bootsplash` masqué après réhydratation de tous les stores
  - `F11` États chargement / vide / erreur + Réessayer
  - `H4` Contrôle qualité (`tsc --noEmit`, absence de `any`/`@ts-ignore`/`fetch`)
  - `H1` `README.md` complet
  - `H2` APK Android release
- **Bonus** :
  - `X4` Tests unitaires (`scaleQuantity`, `validators`, `guards`, `recipeRepository`, stores & sélecteurs)

### Amina
- **Semaine 1 — Navigation, auth, persistance** : `D1`, `D2`, `F1`, `F2`, `E1`, `E2`, `E3`, `E4`, `E5`, `D8`
- **Semaine 2 — Favoris, courses, formulaire, photo** : `D4`, `D5`, `F8`, `G3 + G4 + G5`, `F7`, `D7`
- **Semaine 3 — Carnet, scan QR, permissions** : `D6`, `F9`, `G6`, `G7`
- **Bonus** : `X1` QR de partage, `X2` fusion d'ingrédients, `X3` export/import JSON

### Fin de semaine 3 (ensemble)
- `H3` Vérification de l'historique Git (`git log --oneline --graph --all`, `git shortlog -sn`)
- `H5` Préparation de la démo et soutenance individuelle
