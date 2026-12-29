module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|@react-navigation|react-native-screens|react-native-safe-area-context|react-native-mmkv|react-native-bootsplash|react-native-vision-camera|react-native-image-picker|react-native-fs|react-native-quick-crypto|zustand)/)',
  ],
};
