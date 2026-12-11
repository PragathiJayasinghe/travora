import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { OnboardingScreen, ONBOARDING_SLIDES } from '@/features/onboarding';

jest.mock('react-native-safe-area-context', () => {
  const { View } = require('react-native');
  return {
    SafeAreaView: ({
      children,
      ...props
    }: {
      children: React.ReactNode;
      testID?: string;
    }) => <View {...props}>{children}</View>,
  };
});

jest.mock('@expo/vector-icons', () => {
  const { Text } = require('react-native');
  return {
    Feather: ({ name }: { name: string }) => <Text>{name}</Text>,
  };
});

describe('OnboardingScreen', () => {
  it('renders all 3 onboarding screens and navigates via pagination dots, Next, and Get Started', async () => {
    const onComplete = jest.fn();

    let tree!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      tree = ReactTestRenderer.create(
        <OnboardingScreen onComplete={onComplete} />,
      );
    });

    // Verify all 3 slides exist in data
    expect(ONBOARDING_SLIDES).toHaveLength(3);
    expect(ONBOARDING_SLIDES[0].title).toBe('Discover the World');
    expect(ONBOARDING_SLIDES[1].title).toBe('Explore Every Country');
    expect(ONBOARDING_SLIDES[2].title).toBe('Your Journey, Your Memories');

    // Screen 1 active initially
    const dot0 = () => tree.root.findByProps({ testID: 'onboarding-dot-0' });
    const dot1 = () => tree.root.findByProps({ testID: 'onboarding-dot-1' });
    const dot2 = () => tree.root.findByProps({ testID: 'onboarding-dot-2' });

    expect(dot0().props.accessibilityState.selected).toBe(true);
    expect(dot1().props.accessibilityState.selected).toBe(false);
    expect(dot2().props.accessibilityState.selected).toBe(false);

    // Tap dot 2 -> Screen 2
    await ReactTestRenderer.act(async () => {
      dot1().props.onPress();
    });
    expect(dot1().props.accessibilityState.selected).toBe(true);

    // Tap dot 3 -> Screen 3 (shows Get Started button, hides Skip)
    await ReactTestRenderer.act(async () => {
      dot2().props.onPress();
    });
    expect(dot2().props.accessibilityState.selected).toBe(true);
    expect(
      tree.root.findByProps({ testID: 'onboarding-get-started-button' }),
    ).toBeTruthy();

    // Tap dot 1 -> Return to Screen 1
    await ReactTestRenderer.act(async () => {
      dot0().props.onPress();
    });
    expect(dot0().props.accessibilityState.selected).toBe(true);

    // Tap Next twice to reach Screen 3
    await ReactTestRenderer.act(async () => {
      tree.root.findByProps({ testID: 'onboarding-next-button' }).props.onPress();
    });
    expect(dot1().props.accessibilityState.selected).toBe(true);

    await ReactTestRenderer.act(async () => {
      tree.root.findByProps({ testID: 'onboarding-next-button' }).props.onPress();
    });
    expect(dot2().props.accessibilityState.selected).toBe(true);

    // Tap Get Started -> calls onComplete
    await ReactTestRenderer.act(async () => {
      await tree.root
        .findByProps({ testID: 'onboarding-get-started-button' })
        .props.onPress();
    });
    expect(onComplete).toHaveBeenCalledTimes(1);

    await ReactTestRenderer.act(async () => {
      tree.unmount();
    });
  });
});
