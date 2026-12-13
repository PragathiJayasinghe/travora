import React from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import { normalizeCountry } from '@/features/countries/api/countriesApi';
import { ExploreCountryCard } from '@/features/countries/components/ExploreCountryCard';
import { renderWithProviders } from '../../test/renderWithProviders';
import { SAMPLE_REST_COUNTRIES } from '../../test/testUtils';

const JAPAN = normalizeCountry(SAMPLE_REST_COUNTRIES[0]);

describe('ExploreCountryCard (RNTL)', () => {
  it('displays the country name, metadata, and flag image, and triggers selection callback', async () => {
    const onPress = jest.fn();
    const onToggleFavorite = jest.fn();

    await renderWithProviders(
      <ExploreCountryCard
        country={JAPAN}
        isFavorite={false}
        onPress={onPress}
        onToggleFavorite={onToggleFavorite}
      />,
    );

    expect(screen.getByText('Japan')).toBeTruthy();
    expect(screen.getByText('Tokyo · Asia')).toBeTruthy();
    expect(screen.getByLabelText('Flag of Japan')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('Japan, Asia'));
    expect(onPress).toHaveBeenCalledWith('JPN');
    expect(onToggleFavorite).not.toHaveBeenCalled();
  });

  it('reflects non-favourited and favourited accessibility states and calls onToggleFavorite', async () => {
    const onPress = jest.fn();
    const onToggleFavorite = jest.fn();

    const { rerender } = await renderWithProviders(
      <ExploreCountryCard
        country={JAPAN}
        isFavorite={false}
        onPress={onPress}
        onToggleFavorite={onToggleFavorite}
      />,
    );

    const addBtn = screen.getByLabelText('Add Japan to favourites');
    expect(addBtn.props.accessibilityState).toEqual({
      selected: false,
      disabled: false,
    });

    await fireEvent.press(addBtn);
    expect(onToggleFavorite).toHaveBeenCalledWith('JPN');

    await rerender(
      <ExploreCountryCard
        country={JAPAN}
        isFavorite
        onPress={onPress}
        onToggleFavorite={onToggleFavorite}
      />,
    );

    const removeBtn = screen.getByLabelText('Remove Japan from favourites');
    expect(removeBtn.props.accessibilityState).toEqual({
      selected: true,
      disabled: false,
    });
  });
});
