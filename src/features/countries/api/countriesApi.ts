import {
  createApi,
  fetchBaseQuery,
  FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { setUsingOfflineCache } from '@/features/profile/store/preferencesSlice';
import {
  loadOfflineCountries,
  saveOfflineCountries,
} from '@/storage/offlineCountriesStorage';
import {
  ApiCountryItem,
  Country,
  EXPLORE_REGIONS,
  RegionSummary,
} from '../types/country.types';

/**
 * Keyless public countries API (used because restcountries.com v3.1 was
 * deprecated in favour of API-key-gated v5).
 */
export const COUNTRIES_API_BASE_URL = 'https://www.apicountries.com/';

/**
 * Deterministic popular country codes (Japan, Iceland, Portugal, Morocco,
 * New Zealand, Italy) matched against live API records.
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

function extractCallingCode(callingCodes?: string[]): string | null {
  const first = callingCodes?.find((code) => code.trim().length > 0)?.trim();
  if (!first) {
    return null;
  }
  return first.startsWith('+') ? first : `+${first}`;
}

export function normalizeCountry(item: ApiCountryItem): Country {
  const currencies = (item.currencies ?? [])
    .filter((currency) => Boolean(currency.code && currency.name))
    .map((currency) => ({
      code: currency.code,
      name: currency.name,
      symbol: currency.symbol,
    }));

  const languages = (item.languages ?? [])
    .map((language) => language.name)
    .filter((name): name is string => Boolean(name));

  const cca2 = item.alpha2Code ?? '';
  const cca3 = item.alpha3Code ?? '';
  const flagUrl =
    item.flags?.png ||
    (cca2 ? `https://flagcdn.com/w320/${cca2.toLowerCase()}.png` : '');

  return {
    cca2,
    cca3,
    name: item.name,
    officialName: item.nativeName?.trim() || item.name,
    capital: item.capital?.trim() || null,
    region: item.region,
    subregion: item.subregion?.trim() || null,
    population: item.population ?? 0,
    area: typeof item.area === 'number' && Number.isFinite(item.area) ? item.area : null,
    languages,
    currencies,
    timezones: item.timezones ?? [],
    drivingSide: null,
    callingCode: extractCallingCode(item.callingCodes),
    flagUrl,
    flagAlt: `Flag of ${item.name}`,
    flagEmoji: countryCodeToFlagEmoji(cca2),
  };
}

export function deduplicateAndSortCountries(
  items: ApiCountryItem[],
): Country[] {
  const seen = new Map<string, Country>();

  for (const item of items) {
    if (!item.alpha3Code || !item.name || seen.has(item.alpha3Code)) {
      continue;
    }
    seen.set(item.alpha3Code, normalizeCountry(item));
  }

  return Array.from(seen.values()).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
}

export const countriesApi = createApi({
  reducerPath: 'countriesApi',
  baseQuery: fetchBaseQuery({
    baseUrl: COUNTRIES_API_BASE_URL,
  }),
  keepUnusedDataFor: 300,
  endpoints: (builder) => ({
    getAllCountries: builder.query<Country[], void>({
      async queryFn(_arg, api, _extraOptions, baseQuery) {
        const result = await baseQuery('countries');

        if (!result.error && Array.isArray(result.data)) {
          const normalized = deduplicateAndSortCountries(
            result.data as ApiCountryItem[],
          );
          api.dispatch(setUsingOfflineCache(false));
          // Keep the local cache fresh after every successful online fetch.
          if (normalized.length > 0) {
            saveOfflineCountries(normalized).catch(() => {});
          }
          return { data: normalized };
        }

        const cached = await loadOfflineCountries();
        if (cached.length > 0) {
          api.dispatch(setUsingOfflineCache(true));
          return { data: cached };
        }

        api.dispatch(setUsingOfflineCache(false));
        return {
          error: (result.error ?? {
            status: 'CUSTOM_ERROR',
            error: 'Unable to load countries.',
          }) as FetchBaseQueryError,
        };
      },
    }),
    getCountryByCode: builder.query<Country, string>({
      async queryFn(cca3, api, _extraOptions, baseQuery) {
        const result = await baseQuery(`alpha/${encodeURIComponent(cca3)}`);

        if (!result.error && result.data) {
          const raw = result.data as ApiCountryItem | ApiCountryItem[];
          const record = Array.isArray(raw) ? raw[0] : raw;
          if (record) {
            api.dispatch(setUsingOfflineCache(false));
            return { data: normalizeCountry(record) };
          }
        }

        const cached = await loadOfflineCountries();
        const match = cached.find(
          (country) => country.cca3.toUpperCase() === cca3.toUpperCase(),
        );
        if (match) {
          api.dispatch(setUsingOfflineCache(true));
          return { data: match };
        }

        return {
          error: (result.error ?? {
            status: 'CUSTOM_ERROR',
            error: 'Unable to load country details.',
          }) as FetchBaseQueryError,
        };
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

/** Computes live region counts from API data. */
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
