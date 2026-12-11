/**
 * Travora Design System — Spacing & Layout Tokens
 */

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
} as const;

export type SpacingToken = keyof typeof spacing;

/**
 * Reusable layout metrics shared across screens and components.
 */
export const layout = {
  screenPaddingHorizontal: spacing.lg,
  screenPaddingVertical: spacing.lg,
  minTouchTarget: 48,
  headerHeight: 56,
  inputHeight: 48,
  cardPadding: spacing.lg,
  sectionGap: spacing.xl,
  itemGap: spacing.md,
  iconSm: 16,
  iconMd: 20,
  iconLg: 24,
} as const;
