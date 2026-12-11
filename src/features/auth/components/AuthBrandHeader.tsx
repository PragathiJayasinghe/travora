import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { TRAVORA_LOGO } from '@/features/onboarding';
import { spacing } from '@/theme';

/** Intrinsic aspect ratio of assets/images/travora-logo.png (1024 × 357). */
const LOGO_ASPECT_RATIO = 1024 / 357;
const LOGO_WIDTH = 168;

/**
 * Compact horizontal Travora brand lockup (globe mark + "Travora" wordmark)
 * using the official logo asset.
 */
export const AuthBrandHeader: React.FC = () => (
  <View style={styles.container}>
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

const styles = StyleSheet.create({
  container: {
    alignItems: 'flex-start',
    marginLeft: -spacing.xs,
  },
  logo: {
    width: LOGO_WIDTH,
    height: LOGO_WIDTH / LOGO_ASPECT_RATIO,
  },
});
