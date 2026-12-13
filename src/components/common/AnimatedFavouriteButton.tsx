import React, { useEffect, useRef } from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { layout, radius, shadows, useAppTheme } from '@/theme';

export type AnimatedFavouriteButtonSize = 'sm' | 'md';
export type AnimatedFavouriteButtonVariant = 'overlay' | 'surface';

export interface AnimatedFavouriteButtonProps {
  /** Controlled favourite state from Redux (single source of truth). */
  isFavorite: boolean;
  onPress: () => void;
  /** Accessible description of the action (e.g. "Add Japan to favourites"). */
  accessibilityLabel: string;
  size?: AnimatedFavouriteButtonSize;
  variant?: AnimatedFavouriteButtonVariant;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const SIZE_SPECS: Record<
  AnimatedFavouriteButtonSize,
  { visualSize: number; iconSize: number }
> = {
  sm: { visualSize: 36, iconSize: 18 },
  md: { visualSize: 42, iconSize: 20 },
};

/**
 * Reusable Reanimated favourite heart button with a spring bounce and halo
 * pulse when toggled. Strictly controlled via `isFavorite` so Redux remains
 * the single source of truth, enforces a 48dp minimum touch target, and
 * respects the OS reduced-motion accessibility preference.
 */
export const AnimatedFavouriteButton: React.FC<AnimatedFavouriteButtonProps> =
  ({
    isFavorite,
    onPress,
    accessibilityLabel,
    size = 'sm',
    variant = 'overlay',
    disabled = false,
    style,
    testID,
  }) => {
    const { colors } = useAppTheme();
    const reducedMotion = useReducedMotion();
    const spec = SIZE_SPECS[size];

    const scale = useSharedValue(1);
    const ringScale = useSharedValue(1);
    const ringOpacity = useSharedValue(0);
    const prevFavoriteRef = useRef(isFavorite);

    useEffect(() => {
      if (prevFavoriteRef.current === isFavorite) {
        return;
      }
      prevFavoriteRef.current = isFavorite;

      cancelAnimation(scale);
      cancelAnimation(ringScale);
      cancelAnimation(ringOpacity);

      if (reducedMotion) {
        scale.value = 1;
        ringScale.value = 1;
        ringOpacity.value = 0;
        return;
      }

      if (isFavorite) {
        // Snappy spring pop + expanding blue halo ring on favourite add.
        scale.value = withSequence(
          withSpring(1.24, { damping: 10, stiffness: 380, mass: 0.6 }),
          withSpring(1, { damping: 14, stiffness: 280, mass: 0.7 }),
        );
        ringScale.value = 0.85;
        ringOpacity.value = 0.45;
        ringScale.value = withTiming(1.55, {
          duration: 320,
          easing: Easing.out(Easing.cubic),
        });
        ringOpacity.value = withTiming(0, {
          duration: 320,
          easing: Easing.out(Easing.quad),
        });
      } else {
        // Gentle tactile dip on favourite removal.
        scale.value = withSequence(
          withTiming(0.86, { duration: 90 }),
          withSpring(1, { damping: 15, stiffness: 300 }),
        );
        ringOpacity.value = 0;
      }
    }, [isFavorite, reducedMotion, ringOpacity, ringScale, scale]);

    const animatedCircleStyle = useAnimatedStyle(() => ({
      transform: [{ scale: scale.value }],
    }));

    const animatedRingStyle = useAnimatedStyle(() => ({
      opacity: ringOpacity.value,
      transform: [{ scale: ringScale.value }],
    }));

    const handlePressIn = () => {
      if (disabled || reducedMotion) {
        return;
      }
      cancelAnimation(scale);
      scale.value = withTiming(0.9, { duration: 75 });
    };

    const handlePressOut = () => {
      if (disabled || reducedMotion) {
        return;
      }
      scale.value = withSpring(1, { damping: 15, stiffness: 320 });
    };

    const circleBackground = isFavorite
      ? colors.primary
      : variant === 'surface'
        ? colors.surfaceSubtle
        : colors.whiteAlpha92;

    const iconTint = isFavorite ? colors.textOnPrimary : colors.textPrimary;

    return (
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ selected: isFavorite, disabled }}
        testID={testID}
        style={[styles.touchTarget, disabled && styles.disabled, style]}
      >
        <View
          style={[
            styles.visualContainer,
            { width: spec.visualSize, height: spec.visualSize },
          ]}
        >
          <Animated.View
            pointerEvents="none"
            style={[
              styles.haloRing,
              {
                width: spec.visualSize,
                height: spec.visualSize,
                borderColor: colors.primary,
              },
              animatedRingStyle,
            ]}
          />

          <Animated.View
            style={[
              styles.circle,
              {
                width: spec.visualSize,
                height: spec.visualSize,
                backgroundColor: circleBackground,
              },
              variant === 'overlay' && shadows.sm,
              animatedCircleStyle,
            ]}
          >
            <Feather name="heart" size={spec.iconSize} color={iconTint} />
          </Animated.View>
        </View>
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
  disabled: {
    opacity: 0.45,
  },
  visualContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  haloRing: {
    position: 'absolute',
    borderRadius: radius.full,
    borderWidth: 2,
  },
  circle: {
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
