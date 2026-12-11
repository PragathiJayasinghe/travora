import { deduplicateAndSortCountries } from '@/features/countries/api/countriesApi';
import { filterCountries } from '@/features/countries/utils/countryFilters';
import { SAMPLE_REST_COUNTRIES } from '../test/testUtils';

const countries = deduplicateAndSortCountries(SAMPLE_REST_COUNTRIES);

describe('filterCountries', () => {
  it('returns all countries when query is empty and region is All', () => {
    expect(filterCountries(countries, '', 'All')).toHaveLength(
      countries.length,
    );
  });

  it('filters case-insensitively by country name, official name, capital, and subregion', () => {
    expect(filterCountries(countries, 'japan', 'All').map((c) => c.cca3)).toEqual([
      'JPN',
    ]);
    expect(
      filterCountries(countries, 'reykjavik', 'All').map((c) => c.cca3),
    ).toEqual(['ISL']);
    expect(
      filterCountries(countries, 'portuguese republic', 'All').map(
        (c) => c.cca3,
      ),
    ).toEqual(['PRT']);
    expect(
      filterCountries(countries, 'southern europe', 'All').map((c) => c.cca3),
    ).toEqual(['ITA', 'PRT']);
  });

  it('filters by region using exact REST Countries region values', () => {
    expect(filterCountries(countries, '', 'Europe').map((c) => c.cca3)).toEqual(
      ['ISL', 'ITA', 'PRT'],
    );
    expect(filterCountries(countries, '', 'Africa').map((c) => c.cca3)).toEqual(
      ['MAR'],
    );
  });

  it('combines search query and region filter (Japan + Europe = empty)', () => {
    expect(filterCountries(countries, 'Japan', 'Europe')).toEqual([]);
    expect(
      filterCountries(countries, 'Rome', 'Europe').map((c) => c.cca3),
    ).toEqual(['ITA']);
  });
});
