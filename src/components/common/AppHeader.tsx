import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { layout, spacing, useAppTheme } from '@/theme';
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
  const { colors } = useAppTheme();
  const leftContent =
    leftAccessory ??
    (showBackButton && onBackPress ? (
      <BackButton onPress={onBackPress} />
    ) : null);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background },
        bordered
          ? [styles.bordered, { borderBottomColor: colors.border }]
          : undefined,
        style,
      ]}
    >
      {leftContent ? <View style={styles.sideSlot}>{leftContent}</View> : null}

      <View
        style={[
          styles.titleContainer,
          !leftContent ? styles.titleFlushLeft : undefined,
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

      {rightAccessory || centerTitle ? (
        <View style={[styles.sideSlot, styles.rightSlot]}>{rightAccessory}</View>
      ) : null}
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
    paddingVertical: spacing.xs,
  },
  bordered: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  sideSlot: {
    minWidth: layout.minTouchTarget,
    alignItems: 'flex-start',
    justifyContent: 'center',
    marginLeft: -spacing.xs,
  },
  rightSlot: {
    alignItems: 'flex-end',
    marginLeft: 0,
    marginRight: -spacing.xs,
  },
  titleContainer: {
    flex: 1,
    paddingHorizontal: spacing.xs,
    justifyContent: 'center',
  },
  titleFlushLeft: {
    paddingLeft: 0,
  },
  titleCentered: {
    alignItems: 'center',
  },
});
