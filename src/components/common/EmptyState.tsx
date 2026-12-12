import React, { ComponentProps } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { radius, spacing, useAppTheme } from '@/theme';
import { AppText, BodyText } from './AppText';
import { PrimaryButton } from './AppButton';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: FeatherIconName;
  actionLabel?: string;
  onActionPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon = 'compass',
  actionLabel,
  onActionPress,
  style,
}) => {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.container, style]}>
      <View
        style={[styles.iconCircle, { backgroundColor: colors.primarySoft }]}
      >
        <Feather name={icon} size={28} color={colors.primary} />
      </View>

      <AppText variant="h3" color="textPrimary" align="center" style={styles.title}>
        {title}
      </AppText>

      {description ? (
        <BodyText small align="center" style={styles.description}>
          {description}
        </BodyText>
      ) : null}

      {actionLabel && onActionPress ? (
        <PrimaryButton
          label={actionLabel}
          onPress={onActionPress}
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
  description: {
    maxWidth: 300,
  },
  button: {
    marginTop: spacing.xl,
    alignSelf: 'center',
  },
});
