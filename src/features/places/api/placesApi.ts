import { createApi } from '@reduxjs/toolkit/query/react';
import { CURATED_PLACES_BY_COUNTRY } from '../data/curatedPlaces';
import { PlacesQueryParams, VisitingPlace } from '../types';

const WIKIPEDIA_API_BASE = 'https://en.wikipedia.org/w/api.php';

interface WikiPageItem {
  pageid: number;
  title: string;
  extract?: string;
  thumbnail?: {
    source: string;
    width: number;
    height: number;
  };
  index?: number;
}

interface WikiQueryResponse {
  query?: {
    pages?: Record<string, WikiPageItem>;
  };
}

const EXCLUDED_TITLE_PATTERNS = [
  /^list of\b/i,
  /^tourism in\b/i,
  /^outline of\b/i,
  /^index of\b/i,
  /^category:/i,
  /^geography of\b/i,
  /^history of\b/i,
];

function isUsefulPlacePage(page: WikiPageItem, countryName: string): boolean {
  const title = page.title?.trim();
  if (!title) {
    return false;
  }
  if (title.toLowerCase() === countryName.trim().toLowerCase()) {
    return false;
  }
  if (EXCLUDED_TITLE_PATTERNS.some((pattern) => pattern.test(title))) {
    return false;
  }
  const extract = page.extract?.trim() ?? '';
  return extract.length >= 20;
}

function normalizeDescription(raw?: string): string {
  const cleaned = (raw ?? '').replace(/\s+/g, ' ').trim();
  if (!cleaned) {
    return 'A notable landmark and destination worth exploring.';
  }
  if (cleaned.length <= 180) {
    return cleaned;
  }
  return `${cleaned.slice(0, 177).trimEnd()}...`;
}

export function mapWikipediaPagesToPlaces(
  response: WikiQueryResponse,
  params: PlacesQueryParams,
): VisitingPlace[] {
  const pages = Object.values(response.query?.pages ?? {});
  const filtered = pages
    .filter((page) => isUsefulPlacePage(page, params.countryName))
    .sort((a, b) => {
      // Prioritize pages that include a real thumbnail image, then search rank.
      const aHasImg = a.thumbnail?.source ? 0 : 1;
      const bHasImg = b.thumbnail?.source ? 0 : 1;
      if (aHasImg !== bHasImg) {
        return aHasImg - bHasImg;
      }
      return (a.index ?? 99) - (b.index ?? 99);
    })
    .slice(0, 6);

  return filtered.map((page) => ({
    id: `wiki-${page.pageid}`,
    countryCode: params.cca3,
    countryName: params.countryName,
    name: page.title.trim(),
    description: normalizeDescription(page.extract),
    imageUrl: page.thumbnail?.source,
  }));
}

async function fetchWikipediaPlaces(
  params: PlacesQueryParams,
): Promise<VisitingPlace[]> {
  const query = `tourist attractions landmarks in ${params.countryName}`;
  const url =
    `${WIKIPEDIA_API_BASE}?action=query&generator=search` +
    `&gsrsearch=${encodeURIComponent(query)}` +
    `&gsrlimit=10&prop=pageimages|extracts&exintro=1&explaintext=1` +
    `&exsentences=2&piprop=thumbnail&pithumbsize=600&format=json&origin=*`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Wikipedia API responded with status ${response.status}`);
  }
  const json = (await response.json()) as WikiQueryResponse;
  return mapWikipediaPagesToPlaces(json, params);
}

/**
 * RTK Query API for discovering visiting places per country.
 * Uses curated highlights for featured countries (instant + offline-ready) and
 * falls back to the keyless Wikipedia MediaWiki API for every other country.
 */
export const placesApi = createApi({
  reducerPath: 'placesApi',
  keepUnusedDataFor: 60 * 30,
  baseQuery: async (params: PlacesQueryParams) => {
    const code = params.cca3.trim().toUpperCase();
    const curated = CURATED_PLACES_BY_COUNTRY[code];
    if (curated && curated.length > 0) {
      return { data: curated };
    }

    try {
      const data = await fetchWikipediaPlaces({ ...params, cca3: code });
      return { data };
    } catch (err) {
      return {
        error: {
          status: 'FETCH_ERROR',
          error:
            err instanceof Error
              ? err.message
              : 'Unable to load visiting places',
        },
      };
    }
  },
  endpoints: (builder) => ({
    getPlacesByCountry: builder.query<VisitingPlace[], PlacesQueryParams>({
      query: (params) => params,
    }),
  }),
});

export const { useGetPlacesByCountryQuery } = placesApi;
