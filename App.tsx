import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LoadingIndicator } from '@/components';
import { ComponentShowcase } from '@/dev/ComponentShowcase';
import { useAppFonts } from '@/hooks/useAppFonts';

function App(): React.ReactElement {
  const { fontsLoaded } = useAppFonts();

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      {fontsLoaded ? (
        /* Temporary UI library preview — replace once navigation is added */
        <ComponentShowcase />
      ) : (
        <LoadingIndicator fullScreen message="Loading Travora..." />
      )}
    </SafeAreaProvider>
  );
}

export default App;
