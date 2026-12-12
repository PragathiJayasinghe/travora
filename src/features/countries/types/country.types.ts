export type RegionName =
  | 'Africa'
  | 'Americas'
  | 'Asia'
  | 'Europe'
  | 'Oceania';

export const EXPLORE_REGIONS: readonly RegionName[] = [
  'Africa',
  'Americas',
  'Asia',
  'Europe',
  'Oceania',
];

export interface ApiCountryFlags {
  png: string;
  svg?: string;
}

export interface ApiCountryLanguage {
  name: string;
  iso639_1?: string;
  iso639_2?: string;
  nativeName?: string;
}

export interface ApiCountryCurrency {
  code: string;
  name: string;
  symbol?: string;
}

/**
 * Raw response shape from:
 * - GET https://www.apicountries.com/countries
 * - GET https://www.apicountries.com/alpha/{cca3}
 */
export interface ApiCountryItem {
  name: string;
  nativeName?: string;
  alpha2Code: string;
  alpha3Code: string;
  capital?: string;
  region: string;
  subregion?: string;
  population: number;
  area?: number;
  languages?: ApiCountryLanguage[];
  currencies?: ApiCountryCurrency[];
  timezones?: string[];
  callingCodes?: string[];
  flags?: ApiCountryFlags;
  flag?: string;
}

export interface CountryCurrency {
  code: string;
  name: string;
  symbol?: string;
}

/** Normalized country model used across Travora. */
export interface Country {
  cca2: string;
  cca3: string;
  name: string;
  officialName: string;
  capital: string | null;
  region: string;
  subregion: string | null;
  population: number;
  area?: number | null;
  languages: string[];
  currencies: CountryCurrency[];
  timezones: string[];
  drivingSide: string | null;
  callingCode: string | null;
  flagUrl: string;
  flagAlt: string;
  flagEmoji: string;
}

export interface RegionSummary {
  region: RegionName;
  count: number;
}
