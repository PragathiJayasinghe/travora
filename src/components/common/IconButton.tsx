import React, { ComponentProps } from 'react';
import {
  ActivityIndicator,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ColorToken, layout, radius, shadows, useAppTheme } from '@/theme';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

export type IconButtonVariant =
  | 'default'
  | 'surface'
  | 'tinted'
  | 'filled'
  | 'overlay';
export type IconButtonSize = 'sm' | 'md' | 'lg';

export interface IconButtonProps
  extends Omit<PressableProps, 'style' | 'children'> {
  icon: FeatherIconName;
  accessibilityLabel: string;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  iconColor?: ColorToken;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

const SIZE_CONFIG: Record<
  IconButtonSize,
  { visualSize: number; iconSize: number }
> = {
  sm: { visualSize: 36, iconSize: 18 },
  md: { visualSize: 44, iconSize: 20 },
  lg: { visualSize: 48, iconSize: 24 },
};

export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  accessibilityLabel,
  variant = 'default',
  size = 'md',
  iconColor,
  loading = false,
  disabled = false,
  style,
  ...rest
}) => {
  const { colors } = useAppTheme();
  const isDisabled = disabled || loading;
  const sizeSpec = SIZE_CONFIG[size];

  const getVisualPalette = (pressed: boolean) => {
    if (isDisabled) {
      return {
        backgroundColor:
          variant === 'default' ? colors.transparent : colors.disabledBackground,
        borderColor: colors.transparent,
        tint: colors.disabledText,
      };
    }

    switch (variant) {
      case 'filled':
        return {
          backgroundColor: pressed ? colors.primaryPressed : colors.primary,
          borderColor: colors.transparent,
          tint: iconColor ? colors[iconColor] : colors.textOnPrimary,
        };
      case 'tinted':
        return {
          backgroundColor: pressed ? colors.secondarySoft : colors.primarySoft,
          borderColor: colors.transparent,
          tint: iconColor ? colors[iconColor] : colors.primary,
        };
      case 'surface':
        return {
          backgroundColor: pressed ? colors.surfaceSubtle : colors.surface,
          borderColor: colors.border,
          tint: iconColor ? colors[iconColor] : colors.textPrimary,
        };
      case 'overlay':
        return {
          backgroundColor: pressed ? colors.surface : colors.whiteAlpha92,
          borderColor: colors.transparent,
          tint: iconColor ? colors[iconColor] : colors.textPrimary,
        };
      case 'default':
      default:
        return {
          backgroundColor: pressed ? colors.surfaceSubtle : colors.transparent,
          borderColor: colors.transparent,
          tint: iconColor ? colors[iconColor] : colors.textPrimary,
        };
    }
  };

  return (
    <Pressable
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={[styles.touchTarget, style]}
      {...rest}
    >
      {({ pressed }) => {
        const palette = getVisualPalette(pressed);
        return (
          <View
            style={[
              styles.visual,
              {
                width: sizeSpec.visualSize,
                height: sizeSpec.visualSize,
                backgroundColor: palette.backgroundColor,
                borderColor: palette.borderColor,
              },
              variant === 'surface' ? styles.surfaceBorder : undefined,
              variant === 'surface' || variant === 'overlay'
                ? shadows.sm
                : undefined,
              pressed && !isDisabled ? styles.pressedScale : undefined,
            ]}
          >
            {loading ? (
              <ActivityIndicator size="small" color={palette.tint} />
            ) : (
              <Feather
                name={icon}
                size={sizeSpec.iconSize}
                color={palette.tint}
              />
            )}
          </View>
        );
      }}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  touchTarget: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  visual: {
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  surfaceBorder: {
    borderWidth: 1,
  },
  pressedScale: {
    transform: [{ scale: 0.92 }],
  },
});
