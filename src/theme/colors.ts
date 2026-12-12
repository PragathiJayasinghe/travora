/**
 * Travora Design System — Color Tokens (Light & Dark palettes)
 *
 * Core light palette:
 * - Primary:        Ocean Blue  #2563EB
 * - Secondary:      Sky Blue    #60A5FA
 * - Background:     Off White   #F8FAFC
 * - Surface:        White       #FFFFFF
 * - Primary Text:   Dark Navy   #0F172A
 * - Secondary Text: Slate Grey  #64748B
 * - Border:         Light Grey  #E2E8F0
 * - Accent:         Soft Teal   #14B8A6
 */

export const lightColors = {
  // Core brand palette
  primary: '#2563EB',
  primaryPressed: '#1D4ED8',
  primarySoft: '#EFF6FF',

  secondary: '#60A5FA',
  secondaryPressed: '#3B82F6',
  secondarySoft: '#F0F9FF',

  accent: '#14B8A6',
  accentSoft: '#F0FDFA',

  // Surfaces & backgrounds
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceSubtle: '#F1F5F9',

  // Typography
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
  textOnPrimary: '#FFFFFF',
  textOnDark: '#FFFFFF',

  // Borders & dividers
  border: '#E2E8F0',
  borderFocused: '#2563EB',
  divider: '#E2E8F0',

  // Semantic feedback states
  error: '#DC2626',
  errorSoft: '#FEF2F2',
  errorBorder: '#FECACA',

  warning: '#D97706',
  warningSoft: '#FFFBEB',
  warningBorder: '#FDE68A',

  success: '#0D9488',
  successSoft: '#F0FDFA',

  // Interactive & overlays
  disabledBackground: '#E2E8F0',
  disabledText: '#94A3B8',
  overlay: 'rgba(15, 23, 42, 0.45)',
  overlayLight: 'rgba(15, 23, 42, 0.25)',
  favoriteActive: '#EF4444',
  whiteAlpha85: 'rgba(255, 255, 255, 0.85)',
  whiteAlpha92: 'rgba(255, 255, 255, 0.92)',
  transparent: 'transparent',
} as const;

export type ColorToken = keyof typeof lightColors;
export type ColorPalette = Record<ColorToken, string>;

export const darkColors: ColorPalette = {
  // Core brand palette
  primary: '#3B82F6',
  primaryPressed: '#2563EB',
  primarySoft: '#1E3A5F',

  secondary: '#60A5FA',
  secondaryPressed: '#3B82F6',
  secondarySoft: '#172554',

  accent: '#2DD4BF',
  accentSoft: '#134E4A',

  // Surfaces & backgrounds
  background: '#0F172A',
  surface: '#1E293B',
  surfaceSubtle: '#334155',

  // Typography
  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  textOnPrimary: '#FFFFFF',
  textOnDark: '#FFFFFF',

  // Borders & dividers
  border: '#334155',
  borderFocused: '#60A5FA',
  divider: '#334155',

  // Semantic feedback states
  error: '#F87171',
  errorSoft: '#3B1A1E',
  errorBorder: '#7F1D1D',

  warning: '#FBBF24',
  warningSoft: '#3B2F13',
  warningBorder: '#78350F',

  success: '#2DD4BF',
  successSoft: '#134E4A',

  // Interactive & overlays
  disabledBackground: '#334155',
  disabledText: '#64748B',
  overlay: 'rgba(2, 6, 23, 0.65)',
  overlayLight: 'rgba(2, 6, 23, 0.35)',
  favoriteActive: '#F87171',
  whiteAlpha85: 'rgba(30, 41, 59, 0.88)',
  whiteAlpha92: 'rgba(30, 41, 59, 0.94)',
  transparent: 'transparent',
};

/** Default light palette export (backward-compatible for static styles). */
export const colors: ColorPalette = lightColors;
