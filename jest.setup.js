jest.mock('react-native-mmkv', () => {
  const store = new Map();
  return {
    createMMKV: () => ({
      getString: (key) => (store.has(key) ? store.get(key) : undefined),
      set: (key, value) => store.set(key, String(value)),
      remove: (key) => store.delete(key),
      delete: (key) => store.delete(key),
      clearAll: () => store.clear(),
    }),
  };
});

jest.mock('react-native-bootsplash', () => ({
  hide: jest.fn(() => Promise.resolve()),
  isVisible: jest.fn(() => Promise.resolve(false)),
  useHideAnimation: jest.fn(),
}));

jest.mock('react-native-quick-crypto', () => ({
  createHash: () => ({
    update: () => ({
      digest: () => 'mocked-sha256-hash',
    }),
  }),
}));

jest.mock('react-native-vision-camera', () => ({
  Camera: Object.assign(() => null, {
    getCameraPermissionStatus: jest.fn(() => 'not-determined'),
    requestCameraPermission: jest.fn(() => Promise.resolve('denied')),
  }),
  useCameraDevice: jest.fn(() => undefined),
  useCodeScanner: jest.fn(() => ({})),
  useCameraPermission: () => ({
    hasPermission: false,
    requestPermission: jest.fn(() => Promise.resolve(false)),
  }),
}));

jest.mock('react-native-image-picker', () => ({
  launchCamera: jest.fn(() => Promise.resolve({ assets: [] })),
  launchImageLibrary: jest.fn(() => Promise.resolve({ assets: [] })),
}));

jest.mock('react-native-fs', () => ({
  DocumentDirectoryPath: '/mock/documents',
  copyFile: jest.fn(() => Promise.resolve()),
}));

jest.mock('react-native-qrcode-svg', () => () => null);
jest.mock('react-native-svg', () => ({}));
