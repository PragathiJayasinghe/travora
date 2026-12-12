import { Country } from '@/features/countries/types/country.types';
import {
  JournalEntriesByCountry,
  JournalEntry,
} from '@/storage/journalStorage';

export interface CountryJournalSummary {
  cca3: string;
  country: Country | null;
  entries: readonly JournalEntry[];
  entryCount: number;
  photoCount: number;
  latestEntry: JournalEntry;
  coverPhotoUri: string | null;
  isFavorite: boolean;
}

export interface JournalTotals {
  countriesCount: number;
  notesCount: number;
  photosCount: number;
}

/**
 * Builds per-country journal summaries sorted by most recently updated memory.
 */
export function buildCountryJournalSummaries(
  entriesByCountry: JournalEntriesByCountry,
  countries: readonly Country[],
  favoriteIds: readonly string[],
): CountryJournalSummary[] {
  const countryByCode = new Map(
    countries.map((country) => [country.cca3, country]),
  );
  const favoriteSet = new Set(favoriteIds);
  const summaries: CountryJournalSummary[] = [];

  for (const [cca3, entries] of Object.entries(entriesByCountry)) {
    if (!entries || entries.length === 0) {
      continue;
    }

    const sortedEntries = [...entries].sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt),
    );
    const latestEntry = sortedEntries[0];
    const photoEntries = sortedEntries.filter((entry) => Boolean(entry.photoUri));

    summaries.push({
      cca3,
      country: countryByCode.get(cca3) ?? null,
      entries: sortedEntries,
      entryCount: sortedEntries.length,
      photoCount: photoEntries.length,
      latestEntry,
      coverPhotoUri: photoEntries[0]?.photoUri ?? null,
      isFavorite: favoriteSet.has(cca3),
    });
  }

  return summaries.sort((a, b) =>
    b.latestEntry.updatedAt.localeCompare(a.latestEntry.updatedAt),
  );
}

export function getJournalTotals(
  summaries: readonly CountryJournalSummary[],
): JournalTotals {
  let notesCount = 0;
  let photosCount = 0;

  for (const summary of summaries) {
    notesCount += summary.entryCount;
    photosCount += summary.photoCount;
  }

  return {
    countriesCount: summaries.length,
    notesCount,
    photosCount,
  };
}
