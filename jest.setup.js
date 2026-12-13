/* eslint-env jest */
/**
 * Global Jest mocks for native / Expo modules used across Travora tests.
 */

jest.mock('react-native-safe-area-context', () =>
  require('react-native-safe-area-context/jest/mock').default,
);

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve()),
  removeItem: jest.fn(() => Promise.resolve()),
}));

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(() => Promise.resolve(null)),
  setItemAsync: jest.fn(() => Promise.resolve()),
  deleteItemAsync: jest.fn(() => Promise.resolve()),
}));

jest.mock('expo-font', () => ({
  useFonts: () => [true, null],
  isLoaded: () => true,
  loadAsync: jest.fn(),
}));

jest.mock('@expo-google-fonts/inter', () => ({
  Inter_400Regular: 'Inter_400Regular',
  Inter_500Medium: 'Inter_500Medium',
  Inter_600SemiBold: 'Inter_600SemiBold',
  Inter_700Bold: 'Inter_700Bold',
}));

jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  const Feather = ({ name }) => React.createElement(Text, null, name);
  return { Feather };
});

jest.mock('expo-image-picker', () => ({
  requestMediaLibraryPermissionsAsync: jest.fn(() =>
    Promise.resolve({ granted: true, status: 'granted' }),
  ),
  requestCameraPermissionsAsync: jest.fn(() =>
    Promise.resolve({ granted: true, status: 'granted' }),
  ),
  launchImageLibraryAsync: jest.fn(() =>
    Promise.resolve({ canceled: true, assets: [] }),
  ),
  launchCameraAsync: jest.fn(() =>
    Promise.resolve({ canceled: true, assets: [] }),
  ),
  getPendingResultAsync: jest.fn(() => Promise.resolve([])),
}));

jest.mock('expo-file-system', () => {
  class MockDirectory {
    constructor(...parts) {
      this.uri = parts
        .map((p) => (typeof p === 'string' ? p : p.uri))
        .join('/');
      this.exists = true;
    }
    create = jest.fn();
  }

  class MockFile {
    constructor(...parts) {
      this.uri = parts
        .map((p) => (typeof p === 'string' ? p : p.uri))
        .join('/');
      this.exists = true;
    }
    copy = jest.fn();
    delete = jest.fn();
  }

  return {
    Paths: { document: { uri: 'file:///mock-documents' } },
    Directory: MockDirectory,
    File: MockFile,
  };
});

jest.mock('expo-notifications', () => ({
  getPermissionsAsync: jest.fn(() =>
    Promise.resolve({ granted: true, status: 'granted' }),
  ),
  requestPermissionsAsync: jest.fn(() =>
    Promise.resolve({ granted: true, status: 'granted' }),
  ),
  scheduleNotificationAsync: jest.fn(() => Promise.resolve('mock-notif-id')),
  cancelScheduledNotificationAsync: jest.fn(() => Promise.resolve()),
  SchedulableTriggerInputTypes: { DAILY: 'daily' },
}));

jest.mock('react-native-reanimated', () => {
  const { View, Text, Image, ScrollView } = require('react-native');

  return {
    __esModule: true,
    default: {
      View,
      Text,
      Image,
      ScrollView,
      createAnimatedComponent: (Comp) => Comp,
    },
    View,
    Text,
    Image,
    ScrollView,
    useSharedValue: (initial) => ({ value: initial }),
    useAnimatedStyle: (updater) => updater(),
    useReducedMotion: jest.fn(() => false),
    withTiming: (toValue) => toValue,
    withSpring: (toValue) => toValue,
    withSequence: (...values) => values[values.length - 1],
    withDelay: (_delay, value) => value,
    cancelAnimation: jest.fn(),
    Easing: {
      out: (fn) => fn,
      cubic: (v) => v,
      quad: (v) => v,
    },
    FadeInDown: {
      duration: () => ({ delay: () => ({}) }),
      delay: () => ({}),
    },
    createAnimatedComponent: (Comp) => Comp,
  };
});
