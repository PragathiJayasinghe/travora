import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { TRAVORA_LOGO } from '@/features/onboarding';
import { radius, spacing, useAppTheme } from '@/theme';

/** Intrinsic aspect ratio of assets/images/travora-logo.png (1024 × 357). */
const LOGO_ASPECT_RATIO = 1024 / 357;
const LOGO_WIDTH = 156;

/**
 * Compact horizontal Travora brand lockup (globe mark + "Travora" wordmark)
 * using the official logo asset.
 */
export const AuthBrandHeader: React.FC = () => {
  const { isDark } = useAppTheme();

  return (
    <View style={[styles.container, isDark && styles.darkBadge]}>
      <Image
        source={TRAVORA_LOGO}
        style={styles.logo}
        resizeMode="contain"
        accessibilityRole="image"
        accessibilityLabel="Travora"
        testID="auth-brand-logo"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  darkBadge: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.lg,
  },
  logo: {
    width: LOGO_WIDTH,
    height: LOGO_WIDTH / LOGO_ASPECT_RATIO,
  },
});
