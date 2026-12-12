import React from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { colors, layout, radius, spacing } from '@/theme';

export interface OnboardingPaginationProps {
  count: number;
  activeIndex: number;
  scrollX: Animated.Value;
  pageWidth: number;
  onSelectIndex: (index: number) => void;
}

const INACTIVE_DOT_WIDTH = 8;
const ACTIVE_DOT_WIDTH = 28;
const DOT_HEIGHT = 8;

export const OnboardingPagination: React.FC<OnboardingPaginationProps> = ({
  count,
  activeIndex,
  scrollX,
  pageWidth,
  onSelectIndex,
}) => {
  const safeWidth = Math.max(pageWidth, 1);

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel="Onboarding steps"
      style={styles.container}
    >
      {Array.from({ length: count }).map((_, index) => {
        const inputRange = [
          (index - 1) * safeWidth,
          index * safeWidth,
          (index + 1) * safeWidth,
        ];

        const dotWidth = scrollX.interpolate({
          inputRange,
          outputRange: [INACTIVE_DOT_WIDTH, ACTIVE_DOT_WIDTH, INACTIVE_DOT_WIDTH],
          extrapolate: 'clamp',
        });

        const backgroundColor = scrollX.interpolate({
          inputRange,
          outputRange: [colors.border, colors.primary, colors.border],
          extrapolate: 'clamp',
        });

        const isSelected = index === activeIndex;

        return (
          <Pressable
            key={`onboarding-dot-${index}`}
            onPress={() => onSelectIndex(index)}
            accessibilityRole="tab"
            accessibilityLabel={`Go to screen ${index + 1} of ${count}`}
            accessibilityState={{ selected: isSelected }}
            testID={`onboarding-dot-${index}`}
            hitSlop={8}
            style={styles.dotTouchTarget}
          >
            <Animated.View
              style={[
                styles.dot,
                {
                  width: dotWidth,
                  backgroundColor,
                },
              ]}
            />
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotTouchTarget: {
    minWidth: 36,
    minHeight: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },
  dot: {
    height: DOT_HEIGHT,
    borderRadius: radius.full,
  },
});
