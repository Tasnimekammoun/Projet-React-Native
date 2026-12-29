import { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { Badge, Button, Input, Text } from '@/components/atoms';
import { RatingStars, SearchBar } from '@/components/molecules';
import { PhotoPicker } from '@/components/PhotoPicker';
import { AppLayout } from '@/components/templates';
import type {
  JournalStackParamList,
  RootStackParamList,
} from '@/navigation/types';
import { useAuthStore } from '@/store/authStore';
import { useJournalStore } from '@/store/journalStore';
import { selectAllRecipes, useRecipesStore } from '@/store/recipesStore';
import { useTheme } from '@/theme/ThemeContext';
import { CATEGORY_LABELS } from '@/utils/categories';
import { matchesRecipeSearch } from '@/utils/searchRecipes';

type Props =
  | NativeStackScreenProps<RootStackParamList, 'JournalEntryForm'>
  | NativeStackScreenProps<JournalStackParamList, 'NewEntry'>;

export function JournalEntryScreen({
  navigation,
  route,
}: Props): React.JSX.Element {
  const { theme } = useTheme();
  const userId = useAuthStore((state) => state.session?.id);
  const { addEntry, pendingScannedRecipeId, setPendingScannedRecipeId } =
    useJournalStore(
      useShallow((state) => ({
        addEntry: state.addEntry,
        pendingScannedRecipeId: state.pendingScannedRecipeId,
        setPendingScannedRecipeId: state.setPendingScannedRecipeId,
      })),
    );
  const { catalog, personalByUser, status, loadRecipes } = useRecipesStore(
    useShallow((state) => ({
      catalog: state.catalog,
      personalByUser: state.personalByUser,
      status: state.status,
      loadRecipes: state.loadRecipes,
    })),
  );

  const [recipeId, setRecipeId] = useState(route.params?.recipeId ?? '');
  const [photoUri, setPhotoUri] = useState('');
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [qrNotice, setQrNotice] = useState<string | null>(null);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (status === 'idle') {
      loadRecipes();
    }
  }, [loadRecipes, status]);

  useEffect(() => {
    if (pendingScannedRecipeId) {
      setRecipeId(pendingScannedRecipeId);
      setQrNotice('Recette sélectionnée via le QR code !');
      setError(null);
      setPendingScannedRecipeId(null);
    }
  }, [pendingScannedRecipeId, setPendingScannedRecipeId]);

  const recipes = useMemo(
    () => selectAllRecipes(catalog, personalByUser, userId),
    [catalog, personalByUser, userId],
  );

  const selectedRecipe = useMemo(
    () => recipes.find((item) => item.id === recipeId),
    [recipeId, recipes],
  );

  const filteredRecipes = useMemo(
    () =>
      recipes.filter((recipe) => matchesRecipeSearch(recipe, searchQuery)),
    [recipes, searchQuery],
  );

  const openScanner = () => {
    navigation
      .getParent()
      ?.getParent()
      ?.navigate('CameraCapture', { returnTo: 'JournalEntryForm' });
  };

  const save = () => {
    if (!recipeId) {
      setError('Veuillez choisir une recette (dans la liste ou via QR code).');
      return;
    }
    setError(null);
    addEntry({
      recipeId,
      photoUri,
      date: new Date().toISOString(),
      rating,
      comment: comment.trim(),
    });
    navigation.goBack();
  };

  return (
    <AppLayout scrollable padded>
      <Text variant="title">Nouvelle entrée</Text>

      <View
        style={[
          styles.recipeBox,
          {
            backgroundColor: theme.colors.surface,
            borderColor: error ? theme.colors.error : theme.colors.border,
            marginTop: theme.spacing.md,
          },
        ]}
      >
        <Text variant="caption" color="textSecondary">
          Recette réalisée
        </Text>
        <Text variant="subtitle" style={{ marginTop: 4 }}>
          {selectedRecipe
            ? selectedRecipe.title
            : recipeId
              ? `Recette ${recipeId}`
              : 'Aucune recette sélectionnée'}
        </Text>
        {selectedRecipe ? (
          <View style={[styles.badgeRow, { marginTop: 6 }]}>
            <Badge
              label={CATEGORY_LABELS[selectedRecipe.category]}
              variant="primary"
            />
            <Badge label={selectedRecipe.difficulty} variant="success" />
          </View>
        ) : null}
        {qrNotice ? (
          <Text
            variant="caption"
            color="success"
            style={{ marginTop: theme.spacing.xs }}
          >
            {qrNotice}
          </Text>
        ) : null}
        <View style={[styles.pickerActions, { marginTop: theme.spacing.sm }]}>
          <Button
            title="Choisir dans la liste"
            size="sm"
            variant="secondary"
            onPress={() => setPickerVisible(true)}
            style={styles.flexButton}
          />
          <Button
            title="Scanner un QR"
            size="sm"
            variant="primary"
            onPress={openScanner}
            style={styles.flexButton}
          />
        </View>
      </View>

      <View style={{ marginTop: theme.spacing.md }}>
        <PhotoPicker value={photoUri || null} onChange={setPhotoUri} />
      </View>

      <View style={{ marginTop: theme.spacing.md }}>
        <Text variant="caption" style={{ marginBottom: theme.spacing.xs }}>
          Note ({rating} / 5)
        </Text>
        <RatingStars
          rating={rating}
          size={30}
          onChange={(value) => setRating(value)}
        />
      </View>

      <Input
        label="Commentaire"
        placeholder="Vos remarques, astuces ou ajustements..."
        value={comment}
        onChangeText={setComment}
        multiline
        numberOfLines={4}
        containerStyle={{ marginTop: theme.spacing.md }}
      />

      {error ? (
        <Text
          variant="caption"
          color="error"
          style={{ marginTop: theme.spacing.sm }}
        >
          {error}
        </Text>
      ) : null}

      <Button
        title="Enregistrer dans le carnet"
        onPress={save}
        style={{ marginTop: theme.spacing.lg }}
      />

      <Modal
        visible={pickerVisible}
        animationType="slide"
        onRequestClose={() => setPickerVisible(false)}
      >
        <AppLayout padded>
          <View style={styles.modalHeader}>
            <Text variant="title">Choisir une recette</Text>
            <Button
              title="Fermer"
              size="sm"
              variant="secondary"
              onPress={() => setPickerVisible(false)}
            />
          </View>
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Rechercher par titre ou ingrédient..."
          />
          <FlatList
            data={filteredRecipes}
            keyExtractor={(item) => item.id}
            style={{ marginTop: theme.spacing.sm }}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => {
              const isSelected = item.id === recipeId;
              return (
                <Pressable
                  onPress={() => {
                    setRecipeId(item.id);
                    setQrNotice(null);
                    setError(null);
                    setPickerVisible(false);
                  }}
                  style={[
                    styles.optionRow,
                    {
                      backgroundColor: isSelected
                        ? theme.colors.surface
                        : theme.colors.card,
                      borderColor: isSelected
                        ? theme.colors.primary
                        : theme.colors.border,
                    },
                  ]}
                >
                  <Text variant="body">{item.title}</Text>
                  <Text variant="caption" color="textSecondary">
                    {CATEGORY_LABELS[item.category]} · {item.durationMin} min
                  </Text>
                </Pressable>
              );
            }}
            ListEmptyComponent={
              <Text
                variant="body"
                color="textSecondary"
                style={{ marginTop: theme.spacing.lg, textAlign: 'center' }}
              >
                Aucune recette trouvée.
              </Text>
            }
          />
        </AppLayout>
      </Modal>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  recipeBox: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  pickerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  flexButton: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  optionRow: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
});
