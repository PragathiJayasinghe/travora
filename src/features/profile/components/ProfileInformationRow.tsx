import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppText } from '@/components';
import { colors, fontFamilies, layout, spacing } from '@/theme';

export interface ProfileInformationRowProps {
  label: string;
  value: string;
  onPress?: () => void;
  testID?: string;
}

export const ProfileInformationRow: React.FC<ProfileInformationRowProps> = ({
  label,
  value,
  onPress,
  testID,
}) => {
  const content = (
    <View style={styles.row} testID={testID}>
      <AppText variant="bodySmall" color="textSecondary" style={styles.label}>
        {label}
      </AppText>
      <View style={styles.valueBlock}>
        <AppText
          variant="bodySmall"
          color="textPrimary"
          numberOfLines={1}
          style={styles.value}
        >
          {value}
        </AppText>
        {onPress ? (
          <Feather
            name="chevron-right"
            size={16}
            color={colors.textMuted}
            style={styles.chevron}
          />
        ) : null}
      </View>
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value}`}
        style={({ pressed }) => (pressed ? styles.pressed : undefined)}
      >
        {content}
      </Pressable>
    );
  }

  return content;
};

const styles = StyleSheet.create({
  row: {
    minHeight: layout.minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  label: {
    marginRight: spacing.md,
  },
  valueBlock: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  value: {
    fontFamily: fontFamilies.medium,
    textAlign: 'right',
    flexShrink: 1,
  },
  chevron: {
    marginLeft: spacing.xs,
  },
  pressed: {
    opacity: 0.7,
  },
});
