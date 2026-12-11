import React from 'react';
import { StatusBar } from 'react-native';
import { DefaultTheme, NavigationContainer, Theme } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { LoadingIndicator } from '@/components';
import { useAppFonts } from '@/hooks/useAppFonts';
import { RootNavigator } from '@/navigation/RootNavigator';
import { store as defaultStore, AppStore } from '@/store';
import { colors } from '@/theme';

const navigationTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.textPrimary,
    border: colors.border,
    notification: colors.accent,
  },
};

export interface AppProps {
  /** Allows tests to inject an isolated store. */
  store?: AppStore;
}

function App({ store = defaultStore }: AppProps): React.ReactElement {
  const { fontsLoaded } = useAppFonts();

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" />
        {fontsLoaded ? (
          <NavigationContainer theme={navigationTheme}>
            <RootNavigator />
          </NavigationContainer>
        ) : (
          <LoadingIndicator fullScreen message="Preparing Travora..." />
        )}
      </SafeAreaProvider>
    </Provider>
  );
}

export default App;
