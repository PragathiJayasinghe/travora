/**
 * Travora Design System — Color Tokens
 *
 * Core palette:
 * - Primary:        Ocean Blue  #2563EB
 * - Secondary:      Sky Blue    #60A5FA
 * - Background:     Off White   #F8FAFC
 * - Surface:        White       #FFFFFF
 * - Primary Text:   Dark Navy   #0F172A
 * - Secondary Text: Slate Grey  #64748B
 * - Border:         Light Grey  #E2E8F0
 * - Accent:         Soft Teal   #14B8A6
 */

export const colors = {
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

export type ColorToken = keyof typeof colors;
