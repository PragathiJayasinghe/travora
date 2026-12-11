import { deduplicateAndSortCountries } from '@/features/countries/api/countriesApi';
import {
  formatJournalCountLabel,
  resolveFavouriteCountries,
} from '@/features/favourites/selectors/favouritesSelectors';
import { SAMPLE_REST_COUNTRIES } from '../test/testUtils';

const countries = deduplicateAndSortCountries(SAMPLE_REST_COUNTRIES);

describe('favouritesSelectors', () => {
  it('resolves favourite codes without duplicates and attaches journal note counts', () => {
    const result = resolveFavouriteCountries(
      ['JPN', 'ISL', 'JPN', 'UNKNOWN'],
      countries,
      {
        JPN: [
          {
            id: '1',
            cca3: 'JPN',
            note: 'Kyoto temples',
            createdAt: '2026-12-10T10:00:00Z',
            updatedAt: '2026-12-10T10:00:00Z',
          },
          {
            id: '2',
            cca3: 'JPN',
            note: 'Mount Fuji sunrise',
            createdAt: '2026-12-11T10:00:00Z',
            updatedAt: '2026-12-11T10:00:00Z',
          },
        ],
      },
    );

    expect(result).toHaveLength(3);
    expect(result[0].cca3).toBe('JPN');
    expect(result[0].country?.name).toBe('Japan');
    expect(result[0].journalCount).toBe(2);
    expect(result[1].cca3).toBe('ISL');
    expect(result[1].journalCount).toBe(0);
    expect(result[2].cca3).toBe('UNKNOWN');
    expect(result[2].country).toBeNull();
  });

  it('formats singular, plural, and empty journal counts cleanly', () => {
    expect(formatJournalCountLabel(0)).toBe('No notes yet');
    expect(formatJournalCountLabel(1)).toBe('1 journal note');
    expect(formatJournalCountLabel(3)).toBe('3 journal notes');
  });
});
