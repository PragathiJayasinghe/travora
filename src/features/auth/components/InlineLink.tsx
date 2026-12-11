import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { AppText } from '@/components';
import { fontFamilies, TypographyVariant } from '@/theme';

export interface InlineLinkProps {
  label: string;
  onPress: () => void;
  variant?: TypographyVariant;
  disabled?: boolean;
  accessibilityHint?: string;
  testID?: string;
}

/**
 * Compact text link for use inside label rows and sentences, where a full
 * 48dp-tall TextButton would break the layout. hitSlop keeps the effective
 * touch target accessible.
 */
export const InlineLink: React.FC<InlineLinkProps> = ({
  label,
  onPress,
  variant = 'bodySmall',
  disabled = false,
  accessibilityHint,
  testID,
}) => (
  <Pressable
    onPress={onPress}
    disabled={disabled}
    hitSlop={{ top: 14, bottom: 14, left: 10, right: 10 }}
    accessibilityRole="link"
    accessibilityLabel={label}
    accessibilityHint={accessibilityHint}
    accessibilityState={{ disabled }}
    testID={testID}
    style={({ pressed }) => (pressed ? styles.pressed : undefined)}
  >
    <AppText
      variant={variant}
      color={disabled ? 'disabledText' : 'primary'}
      style={styles.label}
    >
      {label}
    </AppText>
  </Pressable>
);

const styles = StyleSheet.create({
  label: {
    fontFamily: fontFamilies.semibold,
  },
  pressed: {
    opacity: 0.6,
  },
});
