import React, { ComponentProps } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Switch,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppText, CaptionText } from '@/components';
import { fontFamilies, layout, radius, spacing, useAppTheme } from '@/theme';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

export interface SettingsRowProps {
  icon: FeatherIconName;
  title: string;
  description: string;
  valueLabel?: string;
  onPress?: () => void;
  testID?: string;
}

export const SettingsRow: React.FC<SettingsRowProps> = ({
  icon,
  title,
  description,
  valueLabel,
  onPress,
  testID,
}) => {
  const { colors } = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={valueLabel ? `${title}, ${valueLabel}` : title}
      testID={testID}
      style={({ pressed }) => [
        styles.row,
        pressed ? styles.pressed : undefined,
      ]}
    >
      <View
        style={[styles.iconBadge, { backgroundColor: colors.primarySoft }]}
      >
        <Feather name={icon} size={18} color={colors.primary} />
      </View>
      <View style={styles.textBlock}>
        <AppText variant="body" color="textPrimary" style={styles.title}>
          {title}
        </AppText>
        <CaptionText color="textSecondary">{description}</CaptionText>
      </View>
      <View style={styles.rightValue}>
        {valueLabel ? (
          <CaptionText color="primary" style={styles.valueText}>
            {valueLabel}
          </CaptionText>
        ) : null}
        <Feather name="chevron-right" size={18} color={colors.textSecondary} />
      </View>
    </Pressable>
  );
};

export interface SettingsToggleProps {
  icon: FeatherIconName;
  title: string;
  description: string;
  value: boolean;
  loading?: boolean;
  disabled?: boolean;
  onValueChange: (nextValue: boolean) => void;
  testID?: string;
}

export const SettingsToggle: React.FC<SettingsToggleProps> = ({
  icon,
  title,
  description,
  value,
  loading = false,
  disabled = false,
  onValueChange,
  testID,
}) => {
  const { colors } = useAppTheme();
  return (
    <View style={styles.row}>
      <View
        style={[styles.iconBadge, { backgroundColor: colors.primarySoft }]}
      >
        <Feather name={icon} size={18} color={colors.primary} />
      </View>
      <View style={styles.textBlock}>
        <AppText variant="body" color="textPrimary" style={styles.title}>
          {title}
        </AppText>
        <CaptionText color="textSecondary">{description}</CaptionText>
      </View>
      <View style={styles.controlSlot}>
        {loading ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : (
          <Switch
            value={value}
            onValueChange={onValueChange}
            disabled={disabled}
            trackColor={{ false: colors.border, true: colors.secondary }}
            thumbColor={value ? colors.primary : colors.surface}
            accessibilityLabel={title}
            testID={testID}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    minHeight: layout.minTouchTarget + 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm + 2,
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  textBlock: {
    flex: 1,
    marginRight: spacing.sm,
  },
  title: {
    fontFamily: fontFamilies.medium,
    marginBottom: 2,
  },
  rightValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  valueText: {
    fontFamily: fontFamilies.semibold,
  },
  controlSlot: {
    minWidth: 52,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
});
