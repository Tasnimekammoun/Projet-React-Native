import { createMMKV, type MMKV } from 'react-native-mmkv';

export const appStorage: MMKV = createMMKV({ id: 'cooknote-app' });

export const mmkvStorage = {
  getItem: (key: string): string | null =>
    appStorage.getString(key) ?? null,
  setItem: (key: string, value: string): void => {
    appStorage.set(key, value);
  },
  removeItem: (key: string): void => {
    appStorage.remove(key);
  },
};
