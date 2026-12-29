import { useCallback, useState } from 'react';
import { Alert, Image, Linking, StyleSheet, View } from 'react-native';
import {
  launchCamera,
  launchImageLibrary,
  type Asset,
} from 'react-native-image-picker';
import RNFS from 'react-native-fs';
import { Camera } from 'react-native-vision-camera';
import { Button, Text } from '@/components/atoms';
import { useTheme } from '@/theme/ThemeContext';

interface PhotoPickerProps {
  value: string | null;
  onChange: (path: string) => void;
  label?: string;
}

async function copyToAppDocuments(asset: Asset): Promise<string> {
  if (!asset.uri) throw new Error('URI de photo indisponible.');
  const extension = asset.fileName?.split('.').pop() ?? 'jpg';
  const destination = `${RNFS.DocumentDirectoryPath}/cooknote-${Date.now()}.${extension}`;
  await RNFS.copyFile(asset.uri.replace('file://', ''), destination);
  return `file://${destination}`;
}

export function PhotoPicker({
  value,
  onChange,
  label = 'Photo',
}: PhotoPickerProps): React.JSX.Element {
  const { theme } = useTheme();
  const [hasPermission, setHasPermission] = useState(
    Camera.getCameraPermissionStatus() === 'granted',
  );
  const [busy, setBusy] = useState(false);

  const saveAsset = useCallback(
    async (asset: Asset | undefined) => {
      if (!asset) return;
      setBusy(true);
      try {
        onChange(await copyToAppDocuments(asset));
      } catch (error) {
        Alert.alert(
          'Photo',
          error instanceof Error
            ? error.message
            : 'Impossible de copier la photo.',
        );
      } finally {
        setBusy(false);
      }
    },
    [onChange],
  );

  const openCamera = useCallback(async () => {
    const granted =
      hasPermission ||
      (await Camera.requestCameraPermission()) === 'granted';
    if (!granted) {
      Alert.alert('Permission camera', 'Autorisez la camera dans les reglages.', [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Reglages', onPress: () => Linking.openSettings() },
      ]);
      return;
    }
    setHasPermission(true);
    const result = await launchCamera({
      mediaType: 'photo',
      saveToPhotos: false,
      quality: 0.8,
    });
    await saveAsset(result.assets?.[0]);
  }, [hasPermission, saveAsset]);

  const openGallery = useCallback(async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      selectionLimit: 1,
      quality: 0.8,
    });
    await saveAsset(result.assets?.[0]);
  }, [saveAsset]);

  return (
    <View style={styles.container}>
      <Text variant="caption" style={{ marginBottom: theme.spacing.sm }}>
        {label}
      </Text>
      {value ? (
        <Image
          source={{ uri: value }}
          style={[styles.preview, { borderColor: theme.colors.border }]}
        />
      ) : null}
      <View style={styles.actions}>
        <Button
          title="Camera"
          variant="secondary"
          size="sm"
          loading={busy}
          onPress={openCamera}
        />
        <Button
          title="Galerie"
          variant="secondary"
          size="sm"
          loading={busy}
          onPress={openGallery}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  preview: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    borderWidth: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
});
