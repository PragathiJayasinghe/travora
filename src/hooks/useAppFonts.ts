import { useFonts } from 'expo-font';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';

export interface AppFontsState {
  fontsLoaded: boolean;
  fontError: Error | null;
}

/**
 * Loads the Inter font family weights used across Travora's typography system.
 */
export function useAppFonts(): AppFontsState {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  return {
    fontsLoaded: fontsLoaded || Boolean(fontError),
    fontError,
  };
}
