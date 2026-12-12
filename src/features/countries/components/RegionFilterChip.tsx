import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { AppText } from '@/components';
import { colors, fontFamilies, radius, spacing } from '@/theme';
import { RegionFilterOption } from '../utils/countryFilters';

export interface RegionFilterChipProps {
  label: RegionFilterOption;
  selected: boolean;
  onPress: (region: RegionFilterOption) => void;
}

export const RegionFilterChip: React.FC<RegionFilterChipProps> = React.memo(
  ({ label, selected, onPress }) => (
    <Pressable
      onPress={() => onPress(label)}
      accessibilityRole="tab"
      accessibilityLabel={`Filter by ${label}`}
      accessibilityState={{ selected }}
      testID={`region-chip-${label}`}
      hitSlop={4}
      style={({ pressed }) => [
        styles.chip,
        selected ? styles.chipSelected : styles.chipDefault,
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
  ),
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
  chipDefault: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  selectedLabel: {
    fontFamily: fontFamilies.semibold,
  },
  pressed: {
    opacity: 0.85,
  },
});
