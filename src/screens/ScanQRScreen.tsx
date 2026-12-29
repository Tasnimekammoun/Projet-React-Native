import { useCallback, useEffect, useRef, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Camera,
  useCameraDevice,
  useCodeScanner,
} from 'react-native-vision-camera';
import { Button, Text } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import type { RootStackParamList } from '@/navigation/types';
import { RecipeNotFoundError } from '@/repositories/recipeRepository';
import { useJournalStore } from '@/store/journalStore';
import { useRecipesStore } from '@/store/recipesStore';

type Props = NativeStackScreenProps<RootStackParamList, 'CameraCapture'>;

export function ScanQRScreen({ navigation, route }: Props): React.JSX.Element {
  const { returnTo } = route.params;
  const getRecipeById = useRecipesStore((state) => state.getRecipeById);
  const setPendingScannedRecipeId = useJournalStore(
    (state) => state.setPendingScannedRecipeId,
  );
  const [hasPermission, setHasPermission] = useState(
    Camera.getCameraPermissionStatus() === 'granted',
  );
  const [message, setMessage] = useState<string | null>(null);
  const [isHandling, setIsHandling] = useState(false);
  const isHandlingRef = useRef(false);
  const cooldownRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const device = useCameraDevice('back');

  useEffect(() => {
    return () => {
      if (cooldownRef.current) {
        clearTimeout(cooldownRef.current);
      }
    };
  }, []);

  const releaseScanLock = useCallback((delayMs = 1500) => {
    if (cooldownRef.current) {
      clearTimeout(cooldownRef.current);
    }
    cooldownRef.current = setTimeout(() => {
      isHandlingRef.current = false;
      setIsHandling(false);
    }, delayMs);
  }, []);

  const openSettings = () => {
    Linking.openSettings();
  };

  const handleValue = useCallback(
    async (value: string) => {
      if (isHandlingRef.current) {
        return;
      }
      isHandlingRef.current = true;
      setIsHandling(true);
      setMessage(null);

      const match = /^cooknote:\/\/recipe\/(.+)$/u.exec(value.trim());
      if (!match?.[1]) {
        setMessage('QR invalide : format attendu cooknote://recipe/{id}');
        releaseScanLock();
        return;
      }

      try {
        const recipe = await getRecipeById(match[1]);
        if (returnTo === 'JournalEntryForm') {
          setPendingScannedRecipeId(recipe.id);
          navigation.goBack();
        } else {
          navigation.replace('RecipeDetail', { recipeId: recipe.id });
        }
      } catch (error) {
        if (error instanceof RecipeNotFoundError) {
          setMessage(`Recette inconnue : ${error.recipeId}`);
        } else {
          setMessage(
            error instanceof Error
              ? error.message
              : 'Lecture du QR impossible.',
          );
        }
        releaseScanLock();
      }
    },
    [
      getRecipeById,
      navigation,
      releaseScanLock,
      returnTo,
      setPendingScannedRecipeId,
    ],
  );

  const codeScanner = useCodeScanner({
    codeTypes: ['qr'],
    onCodeScanned: (codes) => {
      const value = codes[0]?.value;
      if (value) {
        handleValue(value);
      }
    },
  });

  const requestCamera = async () => {
    const status = await Camera.requestCameraPermission();
    setHasPermission(status === 'granted');
  };

  if (!hasPermission) {
    return (
      <AppLayout padded>
        <Text variant="title">Autorisation caméra</Text>
        <Text variant="body" style={styles.message}>
          La caméra est nécessaire pour lire les QR codes CookNote.
        </Text>
        <View style={styles.actions}>
          <Button title="Autoriser" onPress={requestCamera} />
          <Button
            title="Ouvrir les réglages"
            variant="secondary"
            onPress={openSettings}
          />
        </View>
      </AppLayout>
    );
  }

  if (!device) {
    return (
      <AppLayout padded>
        <Text variant="title">Caméra indisponible</Text>
        <Text variant="body" style={styles.message}>
          Aucun capteur caméra arrière n’a été détecté sur cet appareil.
        </Text>
      </AppLayout>
    );
  }

  return (
    <AppLayout padded>
      <Text variant="title">Scanner un QR CookNote</Text>
      <View style={styles.cameraContainer}>
        <Camera
          style={styles.camera}
          device={device}
          isActive={!isHandling}
          codeScanner={codeScanner}
        />
      </View>
      <Text variant="body" style={styles.message}>
        {isHandling
          ? 'Vérification de la recette...'
          : 'Placez le QR CookNote (cooknote://recipe/{id}) dans le cadre.'}
      </Text>
      {message ? (
        <Text variant="caption" color="error">
          {message}
        </Text>
      ) : null}
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  cameraContainer: {
    width: '100%',
    height: 300,
    overflow: 'hidden',
    borderRadius: 12,
    marginTop: 12,
  },
  camera: {
    width: '100%',
    height: '100%',
  },
  message: {
    marginVertical: 16,
  },
  actions: {
    gap: 8,
  },
});
