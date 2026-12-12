import React, { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppCard, AppText, CaptionText } from '@/components';
import { fontFamilies, radius, spacing, useAppTheme } from '@/theme';
import { RegionName, RegionSummary } from '../types/country.types';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

const REGION_ICONS: Record<RegionName, FeatherIconName> = {
  Africa: 'sun',
  Americas: 'compass',
  Asia: 'globe',
  Europe: 'map',
  Oceania: 'anchor',
};

export interface RegionCardProps {
  summary: RegionSummary;
  onPress: (region: RegionName) => void;
}

export const RegionCard: React.FC<RegionCardProps> = React.memo(
  ({ summary, onPress }) => {
    const { colors } = useAppTheme();
    const iconName = REGION_ICONS[summary.region];
    const countLabel =
      summary.count === 1 ? '1 country' : `${summary.count} countries`;

    return (
      <AppCard
        onPress={() => onPress(summary.region)}
        padding="md"
        borderRadiusSize="lg"
        shadow="sm"
        accessibilityLabel={`${summary.region}, ${countLabel}`}
        style={styles.card}
      >
        <View
          style={styles.row}
          testID={`region-card-${summary.region}`}
        >
          <View
            style={[styles.iconBadge, { backgroundColor: colors.primarySoft }]}
          >
            <Feather name={iconName} size={18} color={colors.primary} />
          </View>

          <View style={styles.textBlock}>
            <AppText
              variant="body"
              color="textPrimary"
              numberOfLines={1}
              style={styles.regionName}
            >
              {summary.region}
            </AppText>
            <CaptionText color="textSecondary" numberOfLines={1}>
              {countLabel}
            </CaptionText>
          </View>

          <Feather
            name="chevron-right"
            size={18}
            color={colors.textSecondary}
          />
        </View>
      </AppCard>
    );
  },
);

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 68,
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm + 2,
  },
  textBlock: {
    flex: 1,
    marginRight: spacing.xs,
  },
  regionName: {
    fontFamily: fontFamilies.semibold,
  },
});
