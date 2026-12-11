import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors, radius, spacing } from '@/theme';
import { AppText } from './AppText';
import { TextButton } from './AppButton';

export interface OfflineBannerProps {
  visible?: boolean;
  message?: string;
  retryLabel?: string;
  onRetry?: () => void;
  style?: StyleProp<ViewStyle>;
}

export const OfflineBanner: React.FC<OfflineBannerProps> = ({
  visible = true,
  message = 'You are offline. Some travel data may be outdated.',
  retryLabel = 'Retry',
  onRetry,
  style,
}) => {
  if (!visible) {
    return null;
  }

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[styles.container, style]}
    >
      <View style={styles.content}>
        <Feather
          name="wifi-off"
          size={18}
          color={colors.warning}
          style={styles.icon}
        />
        <AppText variant="bodySmall" color="textPrimary" style={styles.message}>
          {message}
        </AppText>
      </View>

      {onRetry ? (
        <TextButton
          label={retryLabel}
          onPress={onRetry}
          size="sm"
          style={styles.retryButton}
        />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.warningSoft,
    borderWidth: 1,
    borderColor: colors.warningBorder,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    marginRight: spacing.sm,
  },
  message: {
    flex: 1,
  },
  retryButton: {
    marginLeft: spacing.sm,
  },
});
