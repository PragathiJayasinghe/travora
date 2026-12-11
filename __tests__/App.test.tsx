import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

const mockGetItem = jest.fn();
const mockSetItem = jest.fn();
const mockRemoveItem = jest.fn();

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: (...args: unknown[]) => mockGetItem(...args),
  setItem: (...args: unknown[]) => mockSetItem(...args),
  removeItem: (...args: unknown[]) => mockRemoveItem(...args),
}));

jest.mock('react-native-safe-area-context', () => {
  const { View } = require('react-native');
  return {
    SafeAreaProvider: ({ children }: { children: React.ReactNode }) => (
      <View>{children}</View>
    ),
    SafeAreaView: ({
      children,
      ...props
    }: {
      children: React.ReactNode;
      testID?: string;
    }) => <View {...props}>{children}</View>,
    useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
  };
});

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
  const { Text } = require('react-native');
  return {
    Feather: ({ name }: { name: string }) => <Text>{name}</Text>,
  };
});

beforeEach(() => {
  jest.clearAllMocks();
});

test('shows onboarding on first launch and transitions to auth entry on Skip', async () => {
  mockGetItem.mockResolvedValueOnce(null);
  mockSetItem.mockResolvedValueOnce(undefined);

  let tree!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(<App />);
  });

  expect(tree.root.findByProps({ testID: 'onboarding-screen' })).toBeTruthy();

  const skipButton = tree.root.findByProps({ testID: 'onboarding-skip-button' });
  await ReactTestRenderer.act(async () => {
    await skipButton.props.onPress();
  });

  expect(mockSetItem).toHaveBeenCalledWith(
    '@travora/onboarding_completed',
    'true',
  );
  expect(tree.root.findByProps({ testID: 'auth-entry-screen' })).toBeTruthy();
});

test('skips onboarding on subsequent launches when already completed', async () => {
  mockGetItem.mockResolvedValueOnce('true');

  let tree!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(<App />);
  });

  expect(tree.root.findByProps({ testID: 'auth-entry-screen' })).toBeTruthy();
});
