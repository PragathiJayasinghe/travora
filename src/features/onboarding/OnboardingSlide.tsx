import React from 'react';
import {
  Animated,
  Image,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppText, BodyText, CaptionText } from '@/components';
import { colors, radius, shadows, spacing } from '@/theme';
import { OnboardingSlideItem, TRAVORA_LOGO } from './onboardingData';

export interface OnboardingSlideProps {
  item: OnboardingSlideItem;
  index: number;
  width: number;
  scrollX: Animated.Value;
}

export const OnboardingSlide: React.FC<OnboardingSlideProps> = ({
  item,
  index,
  width,
  scrollX,
}) => {
  const { height: windowHeight } = useWindowDimensions();
  const isCompactHeight = windowHeight < 700;
  const heroHeight = Math.min(
    Math.max(windowHeight * (isCompactHeight ? 0.3 : 0.36), 200),
    320,
  );

  const safeWidth = Math.max(width, 1);
  const inputRange = [
    (index - 1) * safeWidth,
    index * safeWidth,
    (index + 1) * safeWidth,
  ];

  const heroScale = scrollX.interpolate({
    inputRange,
    outputRange: [0.94, 1, 0.94],
    extrapolate: 'clamp',
  });

  const textOpacity = scrollX.interpolate({
    inputRange,
    outputRange: [0.35, 1, 0.35],
    extrapolate: 'clamp',
  });

  const textTranslateY = scrollX.interpolate({
    inputRange,
    outputRange: [14, 0, 14],
    extrapolate: 'clamp',
  });

  return (
    <View style={[styles.slide, { width }]}>
      <View style={styles.brandSlot}>
        {item.showBrandLogo ? (
          <Image
            source={TRAVORA_LOGO}
            style={styles.logo}
            resizeMode="contain"
            accessibilityLabel="Travora logo"
          />
        ) : item.eyebrow ? (
          <View style={styles.eyebrowPill}>
            <CaptionText color="accent">{item.eyebrow}</CaptionText>
          </View>
        ) : null}
      </View>

      <Animated.View
        style={[
          styles.heroCard,
          { height: heroHeight, transform: [{ scale: heroScale }] },
        ]}
      >
        <Image
          source={item.image}
          style={styles.heroImage}
          resizeMode="cover"
          accessibilityLabel={item.title}
        />
      </Animated.View>

      <Animated.View
        style={[
          styles.textSection,
          {
            opacity: textOpacity,
            transform: [{ translateY: textTranslateY }],
          },
        ]}
      >
        <AppText
          variant={isCompactHeight ? 'h1' : 'display'}
          color="textPrimary"
          align="center"
          accessibilityRole="header"
          style={styles.title}
        >
          {item.title}
        </AppText>

        <BodyText
          small={isCompactHeight}
          align="center"
          style={styles.description}
        >
          {item.description}
        </BodyText>

        <View style={styles.highlightsRow}>
          {item.highlights.map((highlight) => (
            <View key={highlight.label} style={styles.highlightChip}>
              <Feather
                name={highlight.icon}
                size={14}
                color={colors.primary}
                style={styles.highlightIcon}
              />
              <CaptionText color="textPrimary">{highlight.label}</CaptionText>
            </View>
          ))}
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  slide: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandSlot: {
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  logo: {
    width: 176,
    height: 44,
  },
  eyebrowPill: {
    backgroundColor: colors.accentSoft,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
  },
  heroCard: {
    width: '100%',
    maxWidth: 380,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadows.md,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  textSection: {
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  title: {
    marginBottom: spacing.md,
  },
  description: {
    paddingHorizontal: spacing.xs,
  },
  highlightsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  highlightChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  highlightIcon: {
    marginRight: spacing.xs + 2,
  },
});
