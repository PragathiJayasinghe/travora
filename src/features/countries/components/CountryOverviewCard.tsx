import React, { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppCard, AppText, CaptionText } from '@/components';
import { fontFamilies, radius, spacing, useAppTheme } from '@/theme';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

export interface CountryOverviewCardProps {
  icon: FeatherIconName;
  label: string;
  value: string;
  subtitle?: string | null;
}

export const CountryOverviewCard: React.FC<CountryOverviewCardProps> = ({
  icon,
  label,
  value,
  subtitle,
}) => {
  const { colors } = useAppTheme();
  return (
    <AppCard padding="md" borderRadiusSize="lg" shadow="sm" style={styles.card}>
      <View
        style={[styles.iconCircle, { backgroundColor: colors.primarySoft }]}
      >
        <Feather name={icon} size={18} color={colors.primary} />
      </View>
      <CaptionText color="textSecondary" numberOfLines={1} style={styles.label}>
        {label}
      </CaptionText>
      <AppText
        variant="body"
        color="textPrimary"
        numberOfLines={2}
        style={styles.value}
      >
        {value}
      </AppText>
      {subtitle ? (
        <CaptionText color="textMuted" numberOfLines={1} style={styles.subtitle}>
          {subtitle}
        </CaptionText>
      ) : null}
    </AppCard>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 118,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm + 2,
  },
  label: {
    marginBottom: spacing.xs,
  },
  value: {
    fontFamily: fontFamilies.semibold,
  },
  subtitle: {
    marginTop: spacing.xs,
  },
});
