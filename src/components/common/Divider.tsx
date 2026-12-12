import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { ColorToken, spacing, SpacingToken, useAppTheme } from '@/theme';
import { CaptionText } from './AppText';

export interface DividerProps {
  orientation?: 'horizontal' | 'vertical';
  color?: ColorToken;
  spacingSize?: SpacingToken;
  label?: string;
  style?: ViewStyle;
}

export const Divider: React.FC<DividerProps> = ({
  orientation = 'horizontal',
  color = 'divider',
  spacingSize,
  label,
  style,
}) => {
  const { colors } = useAppTheme();
  const margin = spacingSize ? spacing[spacingSize] : 0;

  if (orientation === 'vertical') {
    return (
      <View
        accessible={false}
        style={[
          styles.vertical,
          { backgroundColor: colors[color], marginHorizontal: margin },
          style,
        ]}
      />
    );
  }

  if (label) {
    return (
      <View
        style={[styles.labelContainer, { marginVertical: margin }, style]}
        accessible={false}
      >
        <View style={[styles.horizontalFlex, { backgroundColor: colors[color] }]} />
        <CaptionText color="textSecondary" style={styles.label}>
          {label}
        </CaptionText>
        <View style={[styles.horizontalFlex, { backgroundColor: colors[color] }]} />
      </View>
    );
  }

  return (
    <View
      accessible={false}
      style={[
        styles.horizontal,
        { backgroundColor: colors[color], marginVertical: margin },
        style,
      ]}
    />
  );
};

const styles = StyleSheet.create({
  horizontal: {
    height: StyleSheet.hairlineWidth,
    width: '100%',
  },
  horizontalFlex: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
  },
  vertical: {
    width: StyleSheet.hairlineWidth,
    alignSelf: 'stretch',
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  label: {
    marginHorizontal: spacing.md,
  },
});
