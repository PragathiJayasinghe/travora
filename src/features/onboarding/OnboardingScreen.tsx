import React, { useCallback, useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { PrimaryButton, ScreenContainer, TextButton } from '@/components';
import { layout, spacing } from '@/theme';
import { ONBOARDING_SLIDES, OnboardingSlideItem } from './onboardingData';
import { OnboardingPagination } from './OnboardingPagination';
import { OnboardingSlide } from './OnboardingSlide';

export interface OnboardingScreenProps {
  onComplete: () => void | Promise<void>;
}

const VIEWABILITY_CONFIG = {
  viewAreaCoveragePercentThreshold: 50,
};

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  onComplete,
}) => {
  const { width } = useWindowDimensions();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isCompleting, setIsCompleting] = useState(false);

  const flatListRef = useRef<FlatList<OnboardingSlideItem>>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const totalSlides = ONBOARDING_SLIDES.length;
  const isLastSlide = activeIndex === totalSlides - 1;

  const goToSlide = useCallback(
    (index: number) => {
      const clampedIndex = Math.max(0, Math.min(index, totalSlides - 1));
      setActiveIndex(clampedIndex);
      flatListRef.current?.scrollToOffset({
        offset: clampedIndex * width,
        animated: true,
      });
    },
    [totalSlides, width],
  );

  const handleFinish = useCallback(async () => {
    if (isCompleting) {
      return;
    }
    setIsCompleting(true);
    try {
      await onComplete();
    } finally {
      setIsCompleting(false);
    }
  }, [isCompleting, onComplete]);

  const handleNext = useCallback(() => {
    if (isLastSlide) {
      handleFinish();
    } else {
      goToSlide(activeIndex + 1);
    }
  }, [activeIndex, goToSlide, handleFinish, isLastSlide]);

  const handleMomentumScrollEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (width <= 0) {
        return;
      }
      const nextIndex = Math.round(event.nativeEvent.contentOffset.x / width);
      const clamped = Math.max(0, Math.min(nextIndex, totalSlides - 1));
      setActiveIndex(clamped);
    },
    [totalSlides, width],
  );

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: Array<{ index?: number | null }> }) => {
      const firstVisible = viewableItems[0];
      if (typeof firstVisible?.index === 'number') {
        setActiveIndex(firstVisible.index);
      }
    },
  ).current;

  const getItemLayout = useCallback(
    (_: ArrayLike<OnboardingSlideItem> | null | undefined, index: number) => ({
      length: width,
      offset: width * index,
      index,
    }),
    [width],
  );

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    { useNativeDriver: false },
  );

  return (
    <ScreenContainer
      padded={false}
      edges={['top', 'bottom', 'left', 'right']}
      testID="onboarding-screen"
    >
      {/* Top bar with Skip button (hidden on the final screen while preserving layout balance) */}
      <View style={styles.topBar}>
        {!isLastSlide ? (
          <TextButton
            label="Skip"
            size="sm"
            onPress={handleFinish}
            disabled={isCompleting}
            testID="onboarding-skip-button"
            accessibilityLabel="Skip onboarding"
          />
        ) : (
          <View style={styles.skipPlaceholder} />
        )}
      </View>

      {/* Horizontally swipeable onboarding slides */}
      <Animated.FlatList
        ref={flatListRef}
        data={ONBOARDING_SLIDES}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        getItemLayout={getItemLayout}
        onScroll={handleScroll}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={VIEWABILITY_CONFIG}
        testID="onboarding-carousel"
        renderItem={({ item, index }) => (
          <OnboardingSlide
            item={item}
            index={index}
            width={width}
            scrollX={scrollX}
          />
        )}
      />

      {/* Bottom pagination dots and primary navigation CTA */}
      <View style={styles.bottomSection}>
        <OnboardingPagination
          count={totalSlides}
          activeIndex={activeIndex}
          scrollX={scrollX}
          pageWidth={width}
          onSelectIndex={goToSlide}
        />

        <PrimaryButton
          label={isLastSlide ? 'Get Started' : 'Next'}
          trailingIcon={isLastSlide ? 'compass' : 'arrow-right'}
          size="lg"
          fullWidth
          loading={isCompleting}
          onPress={handleNext}
          testID={
            isLastSlide ? 'onboarding-get-started-button' : 'onboarding-next-button'
          }
          style={styles.ctaButton}
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  topBar: {
    minHeight: layout.headerHeight,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  skipPlaceholder: {
    height: layout.minTouchTarget,
  },
  bottomSection: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    alignItems: 'center',
  },
  ctaButton: {
    marginTop: spacing.md,
  },
});
