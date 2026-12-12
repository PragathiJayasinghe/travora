import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppText } from '@/components';
import { radius, spacing, useAppTheme } from '@/theme';

export type StatusBannerVariant = 'error' | 'success';

export interface FormStatusBannerProps {
  message: string | null;
  variant?: StatusBannerVariant;
  testID?: string;
}

/** Inline, screen-reader-announced status banner for auth forms. */
export const FormStatusBanner: React.FC<FormStatusBannerProps> = ({
  message,
  variant = 'error',
  testID,
}) => {
  const { colors } = useAppTheme();

  if (!message) {
    return null;
  }

  const isSuccess = variant === 'success';

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[
        styles.container,
        isSuccess
          ? {
              backgroundColor: colors.successSoft,
              borderColor: colors.accent,
            }
          : {
              backgroundColor: colors.errorSoft,
              borderColor: colors.errorBorder,
            },
      ]}
      testID={testID}
    >
      <Feather
        name={isSuccess ? 'check-circle' : 'alert-circle'}
        size={18}
        color={isSuccess ? colors.success : colors.error}
        style={styles.icon}
      />
      <AppText
        variant="bodySmall"
        color={isSuccess ? 'textPrimary' : 'error'}
        style={styles.message}
      >
        {message}
      </AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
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
