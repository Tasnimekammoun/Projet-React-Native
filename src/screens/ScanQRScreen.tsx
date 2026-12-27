import { Linking, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, Text } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import type { RootStackParamList } from '@/navigation/types';
import { RecipeNotFoundError, recipeRepository } from '@/repositories/recipeRepository';
import { useCameraPermission } from 'react-native-vision-camera';
import { useState } from 'react';

type Props = NativeStackScreenProps<RootStackParamList, 'CameraCapture'>;

export function ScanQRScreen({ navigation }: Props): React.JSX.Element {
  const { hasPermission, requestPermission } = useCameraPermission();
  const [message, setMessage] = useState<string | null>(null);

  const openSettings = () => {
    Linking.openSettings();
  };

  const requestCamera = async () => {
    await requestPermission();
  };

  const handleTestValue = async (value: string) => {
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

  return (
    <AppLayout padded>
      <Text variant="title">Scanner un QR CookNote</Text>
      <Text variant="body" style={styles.message}>
        Scanner VisionCamera actif. Test manuel ci-dessous.
      </Text>
      <View style={styles.actions}>
        <Button
          title="Tester QR connu"
          onPress={() => handleTestValue('cooknote://recipe/r-001')}
        />
        <Button
          title="Tester QR inconnu"
          variant="secondary"
          onPress={() => handleTestValue('cooknote://recipe/inconnu')}
        />
      </View>
      {message ? <Text variant="caption" color="error">{message}</Text> : null}
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  message: {
    marginVertical: 16,
  },
  actions: {
    gap: 8,
  },
});
