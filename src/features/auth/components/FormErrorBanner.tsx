import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppText } from '@/components';
import { colors, radius, spacing } from '@/theme';

export interface FormErrorBannerProps {
  message: string | null;
}

/** Inline, screen-reader-announced banner for form submission errors. */
export const FormErrorBanner: React.FC<FormErrorBannerProps> = ({ message }) => {
  if (!message) {
    return null;
  }

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={styles.container}
      testID="login-error-banner"
    >
      <Feather
        name="alert-circle"
        size={18}
        color={colors.error}
        style={styles.icon}
      />
      <AppText variant="bodySmall" color="error" style={styles.message}>
        {message}
      </AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.errorSoft,
    borderWidth: 1,
    borderColor: colors.errorBorder,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  icon: {
    marginRight: spacing.sm,
    marginTop: 1,
  },
  message: {
    flex: 1,
  },
});
