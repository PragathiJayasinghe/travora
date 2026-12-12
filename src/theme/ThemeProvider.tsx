import React, { createContext, useContext, useMemo } from 'react';
import { selectDarkMode } from '@/features/profile/store/preferencesSlice';
import { useAppSelector } from '@/store/hooks';
import { ColorPalette, darkColors, lightColors } from './colors';

export interface AppThemeContextValue {
  isDark: boolean;
  colors: ColorPalette;
}

const AppThemeContext = createContext<AppThemeContextValue>({
  isDark: false,
  colors: lightColors,
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const isDark = useAppSelector(selectDarkMode);

  const value = useMemo<AppThemeContextValue>(
    () => ({
      isDark,
      colors: isDark ? darkColors : lightColors,
    }),
    [isDark],
  );

  return (
    <AppThemeContext.Provider value={value}>
      {children}
    </AppThemeContext.Provider>
  );
};

/** Returns the active Travora color palette (`light` or `dark`). */
export function useAppTheme(): AppThemeContextValue {
  return useContext(AppThemeContext);
}
