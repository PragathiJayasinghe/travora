import {
  countryCodeToFlagEmoji,
  deduplicateAndSortCountries,
  getTimeOfDayGreeting,
  selectFeaturedCountry,
  selectPopularCountries,
  selectRegionSummaries,
} from '@/features/countries/api/countriesApi';
import {
  favoritesReducer,
  initialFavoritesState,
  toggleFavorite,
} from '@/features/countries/store/favoritesSlice';
import { SAMPLE_REST_COUNTRIES } from '../test/testUtils';

describe('countriesApi helpers', () => {
  it('deduplicates countries by cca3 and sorts alphabetically', () => {
    const duplicated = [...SAMPLE_REST_COUNTRIES, SAMPLE_REST_COUNTRIES[0]];
    const result = deduplicateAndSortCountries(duplicated);

    expect(result).toHaveLength(SAMPLE_REST_COUNTRIES.length);
    expect(result.map((c) => c.name)).toEqual([
      'Canada',
      'Iceland',
      'Italy',
      'Japan',
      'Morocco',
      'New Zealand',
      'Portugal',
    ]);
  });

  it('selects featured and popular countries deterministically without duplicates', () => {
    const countries = deduplicateAndSortCountries(SAMPLE_REST_COUNTRIES);
    const featured = selectFeaturedCountry(countries);
    const popular = selectPopularCountries(countries);

    expect(featured?.cca3).toBe('JPN');
    expect(popular.map((c) => c.cca3)).toEqual([
      'JPN',
      'ISL',
      'PRT',
      'MAR',
      'NZL',
      'ITA',
    ]);
  });

  it('computes accurate region counts from API data', () => {
    const countries = deduplicateAndSortCountries(SAMPLE_REST_COUNTRIES);
    const summaries = selectRegionSummaries(countries);

    expect(summaries).toEqual([
      { region: 'Africa', count: 1 },
      { region: 'Americas', count: 1 },
      { region: 'Asia', count: 1 },
      { region: 'Europe', count: 3 },
      { region: 'Oceania', count: 1 },
    ]);
  });

  it('converts ISO alpha-2 codes to flag emojis and formats greetings', () => {
    expect(countryCodeToFlagEmoji('JP')).toBe('🇯🇵');
    expect(countryCodeToFlagEmoji('invalid')).toBe('🌍');
    expect(getTimeOfDayGreeting(new Date(2026, 0, 1, 9))).toBe('Good morning');
    expect(getTimeOfDayGreeting(new Date(2026, 0, 1, 14))).toBe(
      'Good afternoon',
    );
    expect(getTimeOfDayGreeting(new Date(2026, 0, 1, 20))).toBe('Good evening');
  });
});

describe('favoritesSlice', () => {
  it('adds and removes country codes cleanly', () => {
    const added = favoritesReducer(initialFavoritesState, toggleFavorite('JPN'));
    expect(added.ids).toEqual(['JPN']);

    const removed = favoritesReducer(added, toggleFavorite('JPN'));
    expect(removed.ids).toEqual([]);
  });
});
