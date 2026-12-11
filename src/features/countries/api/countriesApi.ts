import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import {
  Country,
  EXPLORE_REGIONS,
  RegionSummary,
  RestCountryApiItem,
} from '../types/country.types';

export const REST_COUNTRIES_BASE_URL = 'https://restcountries.com/v3.1/';

const COUNTRIES_FIELDS =
  'name,flags,cca2,cca3,capital,region,subregion,population,languages,currencies,continents';

const COUNTRY_DETAILS_FIELDS =
  'name,flags,cca2,cca3,capital,region,subregion,population,languages,currencies,timezones,continents,car,idd';

/**
 * Deterministic popular country codes (Japan, Iceland, Portugal, Morocco,
 * New Zealand, Italy) matched against live REST Countries API records.
 */
export const POPULAR_COUNTRY_CODES: readonly string[] = [
  'JPN',
  'ISL',
  'PRT',
  'MAR',
  'NZL',
  'ITA',
];

export const FEATURED_COUNTRY_CODE = 'JPN';

/** Converts a two-letter ISO 3166-1 alpha-2 code (e.g. "JP") into its flag emoji. */
export function countryCodeToFlagEmoji(cca2: string): string {
  const normalized = cca2.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(normalized)) {
    return '🌍';
  }
  const codePoints = [...normalized].map(
    (char) => 0x1f1e6 + char.charCodeAt(0) - 65,
  );
  return String.fromCodePoint(...codePoints);
}

function extractCallingCode(item: RestCountryApiItem): string | null {
  const root = item.idd?.root?.trim();
  if (!root) {
    return null;
  }
  const suffixes = item.idd?.suffixes;
  if (suffixes && suffixes.length === 1 && suffixes[0]) {
    return `${root}${suffixes[0]}`;
  }
  return root;
}

function capitalize(value?: string): string | null {
  const trimmed = value?.trim();
  if (!trimmed) {
    return null;
  }
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
}

export function normalizeCountry(item: RestCountryApiItem): Country {
  const currencies = item.currencies
    ? Object.entries(item.currencies).map(([code, currency]) => ({
        code,
        name: currency.name,
        symbol: currency.symbol,
      }))
    : [];

  return {
    cca2: item.cca2,
    cca3: item.cca3,
    name: item.name.common,
    officialName: item.name.official,
    capital: item.capital?.[0] ?? null,
    region: item.region,
    subregion: item.subregion ?? null,
    population: item.population ?? 0,
    languages: item.languages ? Object.values(item.languages) : [],
    currencies,
    continents: item.continents ?? [],
    timezones: item.timezones ?? [],
    drivingSide: capitalize(item.car?.side),
    callingCode: extractCallingCode(item),
    flagUrl: item.flags?.png ?? '',
    flagAlt: item.flags?.alt ?? `Flag of ${item.name.common}`,
    flagEmoji: countryCodeToFlagEmoji(item.cca2),
  };
}

export function deduplicateAndSortCountries(
  items: RestCountryApiItem[],
): Country[] {
  const seen = new Map<string, Country>();

  for (const item of items) {
    if (!item.cca3 || !item.name?.common || seen.has(item.cca3)) {
      continue;
    }
    seen.set(item.cca3, normalizeCountry(item));
  }

  return Array.from(seen.values()).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
}

export const countriesApi = createApi({
  reducerPath: 'countriesApi',
  baseQuery: fetchBaseQuery({
    baseUrl: REST_COUNTRIES_BASE_URL,
  }),
  keepUnusedDataFor: 300,
  endpoints: (builder) => ({
    getAllCountries: builder.query<Country[], void>({
      query: () => `all?fields=${COUNTRIES_FIELDS}`,
      transformResponse: (response: RestCountryApiItem[]) =>
        deduplicateAndSortCountries(Array.isArray(response) ? response : []),
    }),
    getCountryByCode: builder.query<Country, string>({
      query: (cca3) =>
        `alpha/${encodeURIComponent(cca3)}?fields=${COUNTRY_DETAILS_FIELDS}`,
      transformResponse: (
        response: RestCountryApiItem | RestCountryApiItem[],
      ) => {
        const record = Array.isArray(response) ? response[0] : response;
        return normalizeCountry(record);
      },
    }),
  }),
});

export const { useGetAllCountriesQuery, useGetCountryByCodeQuery } =
  countriesApi;

/** Deterministically selects the featured destination from real API data. */
export function selectFeaturedCountry(
  countries: readonly Country[],
): Country | null {
  if (countries.length === 0) {
    return null;
  }
  return (
    countries.find((country) => country.cca3 === FEATURED_COUNTRY_CODE) ??
    countries[0]
  );
}

/**
 * Deterministically selects up to 6 popular countries from real API data
 * without duplicate entries.
 */
export function selectPopularCountries(
  countries: readonly Country[],
): Country[] {
  const byCode = new Map(countries.map((country) => [country.cca3, country]));
  const selected: Country[] = [];
  const usedCodes = new Set<string>();

  for (const code of POPULAR_COUNTRY_CODES) {
    const match = byCode.get(code);
    if (match && !usedCodes.has(match.cca3)) {
      selected.push(match);
      usedCodes.add(match.cca3);
    }
  }

  if (selected.length < POPULAR_COUNTRY_CODES.length) {
    for (const country of countries) {
      if (selected.length >= POPULAR_COUNTRY_CODES.length) {
        break;
      }
      if (!usedCodes.has(country.cca3)) {
        selected.push(country);
        usedCodes.add(country.cca3);
      }
    }
  }

  return selected;
}

/** Computes live region counts from REST Countries API data. */
export function selectRegionSummaries(
  countries: readonly Country[],
): RegionSummary[] {
  const counts = new Map<string, number>();

  for (const country of countries) {
    counts.set(country.region, (counts.get(country.region) ?? 0) + 1);
  }

  return EXPLORE_REGIONS.map((region) => ({
    region,
    count: counts.get(region) ?? 0,
  }));
}

export function getTimeOfDayGreeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) {
    return 'Good morning';
  }
  if (hour < 18) {
    return 'Good afternoon';
  }
  return 'Good evening';
}
