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
import { layout, radius, spacing, useAppTheme } from '@/theme';
import { AppText } from './AppText';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'text';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface AppButtonProps
  extends Omit<PressableProps, 'style' | 'children'> {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  leadingIcon?: FeatherIconName;
  trailingIcon?: FeatherIconName;
  style?: StyleProp<ViewStyle>;
}

const SIZE_CONFIG: Record<
  ButtonSize,
  {
    minHeight: number;
    paddingHorizontal: number;
    iconSize: number;
    textVariant: 'buttonSmall' | 'button';
  }
> = {
  sm: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    iconSize: 16,
    textVariant: 'buttonSmall',
  },
  md: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.xl,
    iconSize: 18,
    textVariant: 'button',
  },
  lg: {
    minHeight: 54,
    paddingHorizontal: spacing['2xl'],
    iconSize: 20,
    textVariant: 'button',
  },
};

export const AppButton: React.FC<AppButtonProps> = ({
  label,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  leadingIcon,
  trailingIcon,
  style,
  accessibilityLabel,
  ...rest
}) => {
  const { colors } = useAppTheme();
  const isDisabled = disabled || loading;
  const sizeSpec = SIZE_CONFIG[size];

  const getColors = (pressed: boolean) => {
    if (isDisabled) {
      if (variant === 'text') {
        return {
          backgroundColor: colors.transparent,
          borderColor: colors.transparent,
          contentColor: colors.disabledText,
        };
      }
      if (variant === 'outline') {
        return {
          backgroundColor: colors.transparent,
          borderColor: colors.border,
          contentColor: colors.disabledText,
        };
      }
      return {
        backgroundColor: colors.disabledBackground,
        borderColor: colors.transparent,
        contentColor: colors.disabledText,
      };
    }

    switch (variant) {
      case 'primary':
        return {
          backgroundColor: pressed ? colors.primaryPressed : colors.primary,
          borderColor: colors.transparent,
          contentColor: colors.textOnPrimary,
        };
      case 'secondary':
        return {
          backgroundColor: pressed ? colors.secondaryPressed : colors.primarySoft,
          borderColor: colors.transparent,
          contentColor: pressed ? colors.textOnPrimary : colors.primary,
        };
      case 'outline':
        return {
          backgroundColor: pressed ? colors.primarySoft : colors.surface,
          borderColor: pressed ? colors.primary : colors.border,
          contentColor: colors.textPrimary,
        };
      case 'text':
        return {
          backgroundColor: pressed ? colors.primarySoft : colors.transparent,
          borderColor: colors.transparent,
          contentColor: colors.primary,
        };
    }
  };

  return (
    <Pressable
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => {
        const palette = getColors(pressed);
        return [
          styles.base,
          {
            minHeight: sizeSpec.minHeight,
            paddingHorizontal:
              variant === 'text' ? spacing.sm : sizeSpec.paddingHorizontal,
            backgroundColor: palette.backgroundColor,
            borderColor: palette.borderColor,
            borderWidth: variant === 'outline' ? 1 : 0,
          },
          fullWidth ? styles.fullWidth : undefined,
          style,
        ];
      }}
      {...rest}
    >
      {({ pressed }) => {
        const { contentColor } = getColors(pressed);
        return (
          <View style={styles.content}>
            {loading ? (
              <ActivityIndicator size="small" color={contentColor} />
            ) : (
              <>
                {leadingIcon ? (
                  <Feather
                    name={leadingIcon}
                    size={sizeSpec.iconSize}
                    color={contentColor}
                    style={styles.leadingIcon}
                  />
                ) : null}
                <AppText
                  variant={sizeSpec.textVariant}
                  style={{ color: contentColor }}
                  numberOfLines={1}
                >
                  {label}
                </AppText>
                {trailingIcon ? (
                  <Feather
                    name={trailingIcon}
                    size={sizeSpec.iconSize}
                    color={contentColor}
                    style={styles.trailingIcon}
                  />
                ) : null}
              </>
            )}
          </View>
        );
      }}
    </Pressable>
  );
};

export type PresetButtonProps = Omit<AppButtonProps, 'variant'>;

export const PrimaryButton: React.FC<PresetButtonProps> = (props) => (
  <AppButton variant="primary" {...props} />
);

export const SecondaryButton: React.FC<PresetButtonProps> = (props) => (
  <AppButton variant="secondary" {...props} />
);

export const OutlineButton: React.FC<PresetButtonProps> = (props) => (
  <AppButton variant="outline" {...props} />
);

export const TextButton: React.FC<PresetButtonProps> = (props) => (
  <AppButton variant="text" {...props} />
);

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  fullWidth: {
    width: '100%',
    alignSelf: 'stretch',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  leadingIcon: {
    marginRight: spacing.sm,
  },
  trailingIcon: {
    marginLeft: spacing.sm,
  },
});
