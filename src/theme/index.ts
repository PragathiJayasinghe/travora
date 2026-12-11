import { colors } from './colors';
import { fontFamilies, typography } from './typography';
import { layout, spacing } from './spacing';
import { radius } from './radius';
import { shadows } from './shadows';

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

export { colors, fontFamilies, typography, spacing, layout, radius, shadows };
export type { ColorToken } from './colors';
export type { FontFamilyToken, TypographyVariant } from './typography';
export type { SpacingToken } from './spacing';
export type { RadiusToken } from './radius';
export type { ShadowPreset } from './shadows';
