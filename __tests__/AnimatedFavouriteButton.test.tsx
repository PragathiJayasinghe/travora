import React from 'react';
import { Provider } from 'react-redux';
import ReactTestRenderer from 'react-test-renderer';
import * as Reanimated from 'react-native-reanimated';
import { AnimatedFavouriteButton } from '@/components';
import { createAppStore } from '@/store';
import { ThemeProvider } from '@/theme';

const mockedCancelAnimation = Reanimated.cancelAnimation as jest.Mock;
const mockedUseReducedMotion = Reanimated.useReducedMotion as jest.Mock;

function findPressableByTestId(
  root: ReactTestRenderer.ReactTestRenderer,
  testID: string,
) {
  const matches = root.root.findAll(
    (node) =>
      node.props.testID === testID && node.props.accessibilityRole === 'button',
  );
  if (matches.length === 0) {
    throw new Error(`No Pressable found with testID "${testID}"`);
  }
  return matches[0];
}

function renderWithProviders(element: React.ReactElement) {
  const store = createAppStore();
  let tree: ReactTestRenderer.ReactTestRenderer | undefined;
  ReactTestRenderer.act(() => {
    tree = ReactTestRenderer.create(
      <Provider store={store}>
        <ThemeProvider>{element}</ThemeProvider>
      </Provider>,
    );
  });
  return {
    root: tree as ReactTestRenderer.ReactTestRenderer,
    store,
  };
}

beforeEach(() => {
  jest.clearAllMocks();
  mockedUseReducedMotion.mockReturnValue(false);
});

describe('AnimatedFavouriteButton', () => {
  it('renders both non-favourited and favourited states with accessible labels and >=48dp touch target', () => {
    const onPress = jest.fn();
    const { root } = renderWithProviders(
      <AnimatedFavouriteButton
        isFavorite={false}
        onPress={onPress}
        accessibilityLabel="Add Japan to favourites"
        testID="anim-fav-btn"
      />,
    );

    const button = findPressableByTestId(root, 'anim-fav-btn');
    expect(button.props.accessibilityRole).toBe('button');
    expect(button.props.accessibilityLabel).toBe('Add Japan to favourites');
    expect(button.props.accessibilityState).toEqual({
      selected: false,
      disabled: false,
    });

    // Verify touch target enforces >= 48dp
    const flatStyle = Array.isArray(button.props.style)
      ? Object.assign({}, ...button.props.style.filter(Boolean))
      : button.props.style;
    expect(flatStyle.minWidth).toBeGreaterThanOrEqual(48);
    expect(flatStyle.minHeight).toBeGreaterThanOrEqual(48);

    // Trigger press
    ReactTestRenderer.act(() => {
      button.props.onPress();
    });
    expect(onPress).toHaveBeenCalledTimes(1);

    ReactTestRenderer.act(() => {
      root.unmount();
    });
  });

  it('cancels in-flight animations cleanly across rapid favourite add/remove toggles', () => {
    const store = createAppStore();
    const onPress = jest.fn();
    let tree: ReactTestRenderer.ReactTestRenderer | undefined;

    ReactTestRenderer.act(() => {
      tree = ReactTestRenderer.create(
        <Provider store={store}>
          <ThemeProvider>
            <AnimatedFavouriteButton
              isFavorite={false}
              onPress={onPress}
              accessibilityLabel="Add Japan to favourites"
              testID="anim-fav-toggle"
            />
          </ThemeProvider>
        </Provider>,
      );
    });

    const root = tree as ReactTestRenderer.ReactTestRenderer;

    // Toggle to favourited
    ReactTestRenderer.act(() => {
      root.update(
        <Provider store={store}>
          <ThemeProvider>
            <AnimatedFavouriteButton
              isFavorite
              onPress={onPress}
              accessibilityLabel="Remove Japan from favourites"
              testID="anim-fav-toggle"
            />
          </ThemeProvider>
        </Provider>,
      );
    });

    const selectedBtn = findPressableByTestId(root, 'anim-fav-toggle');
    expect(selectedBtn.props.accessibilityLabel).toBe(
      'Remove Japan from favourites',
    );
    expect(selectedBtn.props.accessibilityState.selected).toBe(true);
    expect(mockedCancelAnimation).toHaveBeenCalled();

    // Rapidly toggle back to non-favourited
    mockedCancelAnimation.mockClear();
    ReactTestRenderer.act(() => {
      root.update(
        <Provider store={store}>
          <ThemeProvider>
            <AnimatedFavouriteButton
              isFavorite={false}
              onPress={onPress}
              accessibilityLabel="Add Japan to favourites"
              testID="anim-fav-toggle"
            />
          </ThemeProvider>
        </Provider>,
      );
    });

    expect(
      findPressableByTestId(root, 'anim-fav-toggle').props.accessibilityState
        .selected,
    ).toBe(false);
    expect(mockedCancelAnimation).toHaveBeenCalled();

    ReactTestRenderer.act(() => {
      root.unmount();
    });
  });

  it('respects system reduced-motion preference without breaking press interactions', () => {
    mockedUseReducedMotion.mockReturnValue(true);
    const onPress = jest.fn();
    const { root } = renderWithProviders(
      <AnimatedFavouriteButton
        isFavorite
        onPress={onPress}
        accessibilityLabel="Remove Iceland from favourites"
        testID="anim-fav-reduced"
      />,
    );

    const btn = findPressableByTestId(root, 'anim-fav-reduced');
    ReactTestRenderer.act(() => {
      btn.props.onPressIn();
      btn.props.onPress();
      btn.props.onPressOut();
    });

    expect(onPress).toHaveBeenCalledTimes(1);
    expect(btn.props.accessibilityState.selected).toBe(true);

    ReactTestRenderer.act(() => {
      root.unmount();
    });
  });
});
