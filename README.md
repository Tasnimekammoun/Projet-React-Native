# CookNote

Application React Native CLI de gestion de recettes, favoris, liste de courses et carnet culinaire.

## Type de projet

- React Native CLI 0.89.1, sans Expo
- TypeScript strict avec `noUncheckedIndexedAccess`
- Android et iOS

## Navigation

React Navigation est choisi pour ses stacks et onglets natifs, son typage complet avec `NativeStackScreenProps` et sa prise en charge des modales.

Le flux public affiche inscription/connexion. Avec une session persistée, l'application ouvre les onglets Découvrir, Courses, Carnet et Profil.

## Installation

```sh
npm install
```

## Lancement

```sh
npm start
npx react-native run-android
```

## Captures

Ajoutez ici les captures Android de l'application finale.

## Répartition des tâches

- Étudiante A : thème, design system, utilitaires, catalogue, découverte, détail et recettes personnelles.
- Amina : MMKV, authentification, navigation, favoris, courses, formulaire, photos, carnet, scan QR et permissions.
