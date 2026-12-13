import React from 'react';
import { Provider } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { render, RenderOptions } from '@testing-library/react-native';
import { AppStore, createAppStore } from '@/store';
import { ThemeProvider } from '@/theme';

export interface RenderWithProvidersOptions
  extends Omit<RenderOptions, 'wrapper'> {
  store?: AppStore;
  /** Wrap the tree in a React Navigation NavigationContainer. */
  withNavigation?: boolean;
}

const INITIAL_SAFE_AREA_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

/**
 * Reusable React Native Testing Library render helper that wraps components
 * with Travora's Redux Provider, SafeAreaProvider, ThemeProvider, and
 * optional NavigationContainer.
 */
export async function renderWithProviders(
  ui: React.ReactElement,
  {
    store = createAppStore(),
    withNavigation = false,
    ...renderOptions
  }: RenderWithProvidersOptions = {},
) {
  const Wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const content = withNavigation ? (
      <NavigationContainer>{children}</NavigationContainer>
    ) : (
      children
    );

    return (
      <Provider store={store}>
        <SafeAreaProvider initialMetrics={INITIAL_SAFE_AREA_METRICS}>
          <ThemeProvider>{content}</ThemeProvider>
        </SafeAreaProvider>
      </Provider>
    );
  };

  const result = await render(ui, { wrapper: Wrapper, ...renderOptions });

  return {
    store,
    ...result,
  };
}
