import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { spacing } from '@/theme';
import { CaptionText, SectionTitle } from './AppText';
import { TextButton } from './AppButton';

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onActionPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle,
  actionLabel,
  onActionPress,
  style,
}) => {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.textBlock}>
        <SectionTitle numberOfLines={1}>{title}</SectionTitle>
        {subtitle ? (
          <CaptionText color="textSecondary" style={styles.subtitle}>
            {subtitle}
          </CaptionText>
        ) : null}
      </View>

      {actionLabel && onActionPress ? (
        <TextButton
          label={actionLabel}
          onPress={onActionPress}
          size="sm"
          trailingIcon="chevron-right"
          style={styles.actionButton}
        />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  textBlock: {
    flex: 1,
    marginRight: spacing.sm,
  },
  subtitle: {
    marginTop: spacing.xs,
  },
  actionButton: {
    marginRight: -spacing.sm,
  },
});
