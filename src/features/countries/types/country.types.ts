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

export interface RestCountryName {
  common: string;
  official: string;
}

export interface RestCountryFlags {
  png: string;
  svg?: string;
  alt?: string;
}

export interface RestCountryCurrency {
  name: string;
  symbol?: string;
}

export interface RestCountryCar {
  side?: string;
}

export interface RestCountryIdd {
  root?: string;
  suffixes?: string[];
}

/**
 * Raw response shape from:
 * GET https://restcountries.com/v3.1/all?fields=...
 * GET https://restcountries.com/v3.1/alpha/{code}?fields=...
 */
export interface RestCountryApiItem {
  name: RestCountryName;
  flags: RestCountryFlags;
  cca2: string;
  cca3: string;
  capital?: string[];
  region: string;
  subregion?: string;
  population: number;
  languages?: Record<string, string>;
  currencies?: Record<string, RestCountryCurrency>;
  continents?: string[];
  timezones?: string[];
  car?: RestCountryCar;
  idd?: RestCountryIdd;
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
  languages: string[];
  currencies: CountryCurrency[];
  continents: string[];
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
