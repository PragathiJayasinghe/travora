import React, { useMemo } from 'react';
import { StatusBar } from 'react-native';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  Theme,
} from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { LoadingIndicator } from '@/components';
import { useAppFonts } from '@/hooks/useAppFonts';
import { RootNavigator } from '@/navigation/RootNavigator';
import { store as defaultStore, AppStore } from '@/store';
import { ThemeProvider, useAppTheme } from '@/theme';

const AppShell: React.FC = () => {
  const { fontsLoaded } = useAppFonts();
  const { isDark, colors } = useAppTheme();

  const navigationTheme = useMemo<Theme>(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.surface,
        text: colors.textPrimary,
        border: colors.border,
        notification: colors.accent,
      },
    };
  }, [colors, isDark]);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      {fontsLoaded ? (
        <NavigationContainer theme={navigationTheme}>
          <RootNavigator />
        </NavigationContainer>
      ) : (
        <LoadingIndicator fullScreen message="Preparing Travora..." />
      )}
    </SafeAreaProvider>
  );
};

export interface AppProps {
  /** Allows tests to inject an isolated store. */
  store?: AppStore;
}

function App({ store = defaultStore }: AppProps): React.ReactElement {
  return (
    <Provider store={store}>
      <ThemeProvider>
        <AppShell />
      </ThemeProvider>
    </Provider>
  );
}

export default App;
