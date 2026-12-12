import React, { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppText, CaptionText } from '@/components';
import { colors, fontFamilies, spacing } from '@/theme';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

export interface CountryInformationRowProps {
  label: string;
  value: string;
  icon?: FeatherIconName;
}

export const CountryInformationRow: React.FC<CountryInformationRowProps> = ({
  label,
  value,
  icon,
}) => (
  <View style={styles.row}>
    <View style={styles.labelRow}>
      {icon ? (
        <Feather
          name={icon}
          size={15}
          color={colors.textSecondary}
          style={styles.icon}
        />
      ) : null}
      <CaptionText color="textSecondary">{label}</CaptionText>
    </View>
    <AppText variant="bodySmall" color="textPrimary" style={styles.value}>
      {value}
    </AppText>
  </View>
);

const styles = StyleSheet.create({
  row: {
    paddingVertical: spacing.sm + 2,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  icon: {
    marginRight: spacing.xs + 2,
  },
  value: {
    fontFamily: fontFamilies.medium,
  },
});
