import { colors, darkColors, lightColors } from './colors';
import { fontFamilies, typography } from './typography';
import { layout, spacing } from './spacing';
import { radius } from './radius';
import { shadows } from './shadows';
import { ThemeProvider, useAppTheme } from './ThemeProvider';

export const theme = {
  colors,
  fontFamilies,
  typography,
  spacing,
  layout,
  radius,
  shadows,
} as const;

export type Theme = typeof theme;

export {
  colors,
  lightColors,
  darkColors,
  fontFamilies,
  typography,
  spacing,
  layout,
  radius,
  shadows,
  ThemeProvider,
  useAppTheme,
};
export type { ColorPalette, ColorToken } from './colors';
export type { AppThemeContextValue } from './ThemeProvider';
export type { FontFamilyToken, TypographyVariant } from './typography';
export type { SpacingToken } from './spacing';
export type { RadiusToken } from './radius';
export type { ShadowPreset } from './shadows';
