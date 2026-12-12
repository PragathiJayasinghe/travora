import React, { ComponentProps } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { radius, spacing, useAppTheme } from '@/theme';
import { AppText, BodyText } from './AppText';
import { PrimaryButton } from './AppButton';

export type FeatherIconName = ComponentProps<typeof Feather>['name'];

export interface ErrorStateProps {
  title?: string;
  message?: string;
  icon?: FeatherIconName;
  retryLabel?: string;
  onRetry?: () => void;
  style?: StyleProp<ViewStyle>;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Something went wrong',
  message = 'We could not load this content right now. Please try again.',
  icon = 'alert-circle',
  retryLabel = 'Try Again',
  onRetry,
  style,
}) => {
  const { colors } = useAppTheme();
  return (
    <View
      accessibilityRole="alert"
      style={[styles.container, style]}
    >
      <View style={[styles.iconCircle, { backgroundColor: colors.errorSoft }]}>
        <Feather name={icon} size={28} color={colors.error} />
      </View>

      <AppText variant="h3" color="textPrimary" align="center" style={styles.title}>
        {title}
      </AppText>

      <BodyText small align="center" style={styles.message}>
        {message}
      </BodyText>

      {onRetry ? (
        <PrimaryButton
          label={retryLabel}
          leadingIcon="refresh-cw"
          onPress={onRetry}
          size="md"
          style={styles.button}
        />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing['2xl'],
    paddingHorizontal: spacing.xl,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    marginBottom: spacing.sm,
  },
  message: {
    maxWidth: 300,
  },
  button: {
    marginTop: spacing.xl,
    alignSelf: 'center',
  },
});
