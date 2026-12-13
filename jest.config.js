module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/jest.setup.js'],
  testTimeout: 15000,
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|@react-native-community|react-native-reanimated|react-native-worklets|react-native-safe-area-context|react-native-screens|@react-navigation|expo|expo-.*|@expo|@expo/.*|@expo-google-fonts|react-redux|@reduxjs/toolkit|redux|redux-thunk|reselect|immer)/)',
  ],
};
