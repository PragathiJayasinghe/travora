import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { AppText } from '@/components';
import { fontFamilies, radius, spacing, useAppTheme } from '@/theme';
import { RegionFilterOption } from '../utils/countryFilters';

export interface RegionFilterChipProps {
  label: RegionFilterOption;
  selected: boolean;
  onPress: (region: RegionFilterOption) => void;
}

export const RegionFilterChip: React.FC<RegionFilterChipProps> = React.memo(
  ({ label, selected, onPress }) => {
    const { colors } = useAppTheme();
    return (
      <Pressable
        onPress={() => onPress(label)}
        accessibilityRole="tab"
        accessibilityLabel={`Filter by ${label}`}
        accessibilityState={{ selected }}
        testID={`region-chip-${label}`}
        hitSlop={4}
        style={({ pressed }) => [
          styles.chip,
          {
            backgroundColor: selected ? colors.primary : colors.surface,
            borderColor: selected ? colors.primary : colors.border,
          },
          pressed ? styles.pressed : undefined,
        ]}
      >
        <AppText
          variant="bodySmall"
          color={selected ? 'textOnPrimary' : 'textPrimary'}
          style={selected ? styles.selectedLabel : undefined}
          numberOfLines={1}
        >
          {label}
        </AppText>
      </Pressable>
    );
  },
);

const styles = StyleSheet.create({
  chip: {
    minHeight: 40,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  selectedLabel: {
    fontFamily: fontFamilies.semibold,
  },
  pressed: {
    opacity: 0.85,
  },
});
