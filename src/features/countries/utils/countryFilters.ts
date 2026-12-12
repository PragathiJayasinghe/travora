import { ImageSourcePropType } from 'react-native';
import { Country, RegionName } from '../types/country.types';

export type RegionFilterOption = 'All' | RegionName;

export const REGION_FILTER_OPTIONS: readonly RegionFilterOption[] = [
  'All',
  'Europe',
  'Asia',
  'Africa',
  'Americas',
  'Oceania',
];

/**
 * Curated bundled destination photography keyed by ISO alpha-3 code.
 * Countries without a curated photo fall back cleanly to their official flag.
 */
export const CURATED_COUNTRY_IMAGES: Partial<
  Record<string, ImageSourcePropType>
> = {
  JPN: require('../../../../assets/images/featured-japan.jpg'),
  ISL: require('../../../../assets/images/country-iceland.jpg'),
  PRT: require('../../../../assets/images/country-portugal.jpg'),
  MAR: require('../../../../assets/images/country-morocco.jpg'),
  NZL: require('../../../../assets/images/country-newzealand.jpg'),
  ITA: require('../../../../assets/images/country-italy.jpg'),
  LKA: require('../../../../assets/images/country-srilanka.jpg'),
};

/**
 * Filters cached REST Countries records by region and case-insensitive search
 * query across common name, official name, capital city, region, and subregion.
 */
export function filterCountries(
  countries: readonly Country[],
  query: string,
  region: RegionFilterOption,
): Country[] {
  const normalizedQuery = query.trim().toLowerCase();

  return countries.filter((country) => {
    if (region !== 'All' && country.region !== region) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const searchableFields = [
      country.name,
      country.officialName,
      country.capital ?? '',
      country.region,
      country.subregion ?? '',
    ];

    return searchableFields.some((field) =>
      field.toLowerCase().includes(normalizedQuery),
    );
  });
}
