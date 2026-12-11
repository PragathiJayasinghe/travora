import { Country } from '@/features/countries/types/country.types';
import { JournalEntriesByCountry } from '@/storage/journalStorage';

export interface FavouriteCountryItem {
  cca3: string;
  country: Country | null;
  journalCount: number;
}

/**
 * Resolves saved `cca3` codes against cached API country records without
 * duplicates, attaching each country's personal journal note count.
 */
export function resolveFavouriteCountries(
  favoriteIds: readonly string[],
  countries: readonly Country[],
  entriesByCountry: JournalEntriesByCountry,
): FavouriteCountryItem[] {
  const byCode = new Map(countries.map((country) => [country.cca3, country]));
  const seen = new Set<string>();
  const resolved: FavouriteCountryItem[] = [];

  for (const cca3 of favoriteIds) {
    if (!cca3 || seen.has(cca3)) {
      continue;
    }
    seen.add(cca3);
    resolved.push({
      cca3,
      country: byCode.get(cca3) ?? null,
      journalCount: entriesByCountry[cca3]?.length ?? 0,
    });
  }

  return resolved;
}

export function formatJournalCountLabel(count: number): string {
  if (count <= 0) {
    return 'No notes yet';
  }
  return count === 1 ? '1 journal note' : `${count} journal notes`;
}
