import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import {
  radius,
  RadiusToken,
  ShadowPreset,
  shadows,
  spacing,
  SpacingToken,
  useAppTheme,
} from '@/theme';

export interface AppCardProps {
  children: React.ReactNode;
  onPress?: () => void;
  padding?: SpacingToken | 'none';
  borderRadiusSize?: RadiusToken;
  shadow?: ShadowPreset;
  bordered?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export const AppCard: React.FC<AppCardProps> = ({
  children,
  onPress,
  padding = 'lg',
  borderRadiusSize = 'lg',
  shadow = 'sm',
  bordered = true,
  accessibilityLabel,
  style,
}) => {
  const { colors } = useAppTheme();
  const cardStyle: StyleProp<ViewStyle> = [
    styles.base,
    shadows[shadow],
    {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: radius[borderRadiusSize],
      padding: padding === 'none' ? 0 : spacing[padding],
      borderWidth: bordered ? 1 : 0,
    },
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={({ pressed }) => [
          cardStyle,
          pressed ? styles.pressed : undefined,
        ]}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={cardStyle}>{children}</View>;
};

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.94,
    transform: [{ scale: 0.99 }],
  },
});
