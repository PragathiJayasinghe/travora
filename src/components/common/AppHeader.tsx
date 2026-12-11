import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { colors, layout, spacing } from '@/theme';
import { AppText, CaptionText } from './AppText';
import { BackButton } from '../navigation/BackButton';

export interface AppHeaderProps {
  title?: string;
  subtitle?: string;
  showBackButton?: boolean;
  onBackPress?: () => void;
  leftAccessory?: React.ReactNode;
  rightAccessory?: React.ReactNode;
  centerTitle?: boolean;
  bordered?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  title,
  subtitle,
  showBackButton = false,
  onBackPress,
  leftAccessory,
  rightAccessory,
  centerTitle = false,
  bordered = false,
  style,
}) => {
  const leftContent =
    leftAccessory ??
    (showBackButton && onBackPress ? (
      <BackButton onPress={onBackPress} />
    ) : null);

  return (
    <View
      style={[
        styles.container,
        bordered ? styles.bordered : undefined,
        style,
      ]}
    >
      <View style={styles.sideSlot}>{leftContent}</View>

      <View
        style={[
          styles.titleContainer,
          centerTitle ? styles.titleCentered : undefined,
        ]}
      >
        {title ? (
          <AppText
            variant="h3"
            color="textPrimary"
            numberOfLines={1}
            accessibilityRole="header"
          >
            {title}
          </AppText>
        ) : null}
        {subtitle ? (
          <CaptionText color="textSecondary" numberOfLines={1}>
            {subtitle}
          </CaptionText>
        ) : null}
      </View>

      <View style={[styles.sideSlot, styles.rightSlot]}>{rightAccessory}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    minHeight: layout.headerHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: layout.screenPaddingHorizontal,
    backgroundColor: colors.background,
  },
  bordered: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  sideSlot: {
    minWidth: layout.minTouchTarget,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  rightSlot: {
    alignItems: 'flex-end',
  },
  titleContainer: {
    flex: 1,
    paddingHorizontal: spacing.sm,
    justifyContent: 'center',
  },
  titleCentered: {
    alignItems: 'center',
  },
});
