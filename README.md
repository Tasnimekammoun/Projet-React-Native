<<<<<<< HEAD
# CookNote

Application mobile de gestion de recettes de cuisine, de liste de courses et de journal culinaire.

## Type de projet

- **Framework** : React Native CLI (`0.89.1`) — sans Expo
- **Langage** : TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`)
- **Plateforme cible** : Android (et iOS)

## Navigation

L'application s'articule autour de deux flux principaux (voir `src/navigation/types.ts`) :

- **Authentification (`AuthStack`)** :
  - `Login` : Connexion locale
  - `Register` : Inscription locale
- **Application principale (`MainTabs` + `RootStack`)** :
  - `Recipes` : Catalogue et recherche de recettes
  - `ShoppingList` : Liste de courses générée depuis les recettes
  - `Journal` : Journal culinaire (notes, photos, commentaires)
  - `Profile` : Profil utilisateur et thème clair/sombre
  - `RecipeDetail` : Détail d'une recette avec ajustement des portions
  - `RecipeForm` : Création ou édition d'une recette
  - `DesignSystemTest` : Écran de vérification du design system

## Installation

### Prérequis

- Node.js `>= 22.11.0`
- JDK 17+ et Android SDK (`platform-tools` dans le `PATH`)
- Un émulateur Android ou un téléphone physique avec le débogage USB activé

### Étapes

```sh
npm install
```

## Lancement

1. Démarrer le serveur Metro :

```sh
npm start
```

2. Dans un second terminal, compiler et lancer sur Android :

```sh
npx react-native run-android
```

## Captures

_À compléter avec les captures d'écran de l'application._

## Répartition

- **Étudiante A (Tasnime Kammoun)** : Initialisation du projet (`A1`, `A2`, `A3`), types (`C1`), design system (`B1`–`B6`), utilitaires (`C7`), catalogue JSON (`C2`).
- **Amina** : Configuration Git (`A5`, `A6`, `A7`), persistance MMKV / repositories / store (`D1`+), authentification et navigation (`E1`–`E5`).
=======
# Projet-React-Native
>>>>>>> origin/tasnime
