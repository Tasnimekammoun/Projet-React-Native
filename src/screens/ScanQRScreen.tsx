import { Linking, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, Text } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import type { RootStackParamList } from '@/navigation/types';
import { RecipeNotFoundError, recipeRepository } from '@/repositories/recipeRepository';
import {
  Camera,
  useCameraDevice,
} from 'react-native-vision-camera';
import { useBarcodeScanner } from '@mgcrea/vision-camera-barcode-scanner';
import { Worklets } from 'react-native-worklets-core';
import { useCallback, useMemo, useState } from 'react';

type Props = NativeStackScreenProps<RootStackParamList, 'CameraCapture'>;

export function ScanQRScreen({ navigation }: Props): React.JSX.Element {
  const [hasPermission, setHasPermission] = useState(
    Camera.getCameraPermissionStatus() === 'granted',
  );
  const [message, setMessage] = useState<string | null>(null);
  const device = useCameraDevice('back');

  const openSettings = () => {
    Linking.openSettings();
  };

  const handleValue = useCallback(async (value: string) => {
    const match = /^cooknote:\/\/recipe\/(.+)$/u.exec(value);
    if (!match?.[1]) {
      setMessage('QR invalide: format attendu cooknote://recipe/{id}');
      return;
    }
    try {
      const recipe = await recipeRepository.getById(match[1]);
      navigation.replace('RecipeDetail', { recipeId: recipe.id });
    } catch (error) {
      if (error instanceof RecipeNotFoundError) {
        setMessage(`Recette inconnue: ${error.recipeId}`);
      } else {
        setMessage('Lecture du QR impossible.');
      }
    }
  }, [navigation]);

  const runOnJS = useMemo(
    () => Worklets.createRunOnJS(handleValue),
    [handleValue],
  );

  const { props: cameraProps } = useBarcodeScanner({
    barcodeTypes: ['qr'],
    fps: 5,
    onBarcodeScanned: (barcodes) => {
      'worklet';
      const value = barcodes[0]?.value;
      if (value) runOnJS(value);
    },
  });

  const requestCamera = async () => {
    const status = await Camera.requestCameraPermission();
    setHasPermission(status === 'granted');
  };

  if (!hasPermission) {
    return (
      <AppLayout padded>
        <Text variant="title">Autorisation camera</Text>
        <Text variant="body" style={styles.message}>
          La camera est necessaire pour lire les QR CookNote.
        </Text>
        <View style={styles.actions}>
          <Button title="Autoriser" onPress={requestCamera} />
          <Button title="Ouvrir les reglages" variant="secondary" onPress={openSettings} />
        </View>
      </AppLayout>
    );
  }

  if (!device) {
    return (
      <AppLayout padded>
        <Text variant="title">Camera indisponible</Text>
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
          isActive
          {...cameraProps}
        />
      </View>
      <Text variant="body" style={styles.message}>
        Placez le QR CookNote dans la camera.
      </Text>
      {message ? <Text variant="caption" color="error">{message}</Text> : null}
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  cameraContainer: {
    width: '100%',
    height: 280,
    overflow: 'hidden',
    borderRadius: 12,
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
