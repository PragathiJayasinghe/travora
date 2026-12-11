import ReactTestRenderer from 'react-test-renderer';
import type { RestCountryApiItem } from '@/features/countries/types/country.types';

type MockResponseInit = { status?: number; body?: unknown };

/** Builds a fetch Response stand-in compatible with both fetch and RTK Query fetchBaseQuery. */
export function mockResponse({ status = 200, body = {} }: MockResponseInit = {}) {
  const serialized = JSON.stringify(body);
  const res = {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get: (name: string) =>
        name.toLowerCase() === 'content-type' ? 'application/json' : null,
    },
    json: () => Promise.resolve(body),
    text: () => Promise.resolve(serialized),
    clone: () => res,
  };
  return res as unknown as Response;
}

export const EMILY_LOGIN_RESPONSE = {
  id: 1,
  username: 'emilys',
  email: 'emily.johnson@x.dummyjson.com',
  firstName: 'Emily',
  lastName: 'Johnson',
  gender: 'female',
  image: 'https://dummyjson.com/icon/emilys/128',
  accessToken: 'access-token-123',
  refreshToken: 'refresh-token-456',
};

export const SAMPLE_REST_COUNTRIES: RestCountryApiItem[] = [
  {
    name: { common: 'Japan', official: 'Japan' },
    flags: { png: 'https://flagcdn.com/w320/jp.png', alt: 'Flag of Japan' },
    cca2: 'JP',
    cca3: 'JPN',
    capital: ['Tokyo'],
    region: 'Asia',
    subregion: 'Eastern Asia',
    population: 125836021,
    languages: { jpn: 'Japanese' },
    currencies: { JPY: { name: 'Japanese yen', symbol: '¥' } },
    continents: ['Asia'],
    timezones: ['UTC+09:00'],
    car: { side: 'left' },
    idd: { root: '+8', suffixes: ['1'] },
  },
  {
    name: { common: 'Iceland', official: 'Iceland' },
    flags: { png: 'https://flagcdn.com/w320/is.png', alt: 'Flag of Iceland' },
    cca2: 'IS',
    cca3: 'ISL',
    capital: ['Reykjavik'],
    region: 'Europe',
    subregion: 'Northern Europe',
    population: 366425,
    languages: { isl: 'Icelandic' },
    currencies: { ISK: { name: 'Icelandic króna', symbol: 'kr' } },
    continents: ['Europe'],
    timezones: ['UTC'],
    car: { side: 'right' },
    idd: { root: '+3', suffixes: ['54'] },
  },
  {
    name: { common: 'Portugal', official: 'Portuguese Republic' },
    flags: { png: 'https://flagcdn.com/w320/pt.png', alt: 'Flag of Portugal' },
    cca2: 'PT',
    cca3: 'PRT',
    capital: ['Lisbon'],
    region: 'Europe',
    subregion: 'Southern Europe',
    population: 10305564,
    languages: { por: 'Portuguese' },
    currencies: { EUR: { name: 'Euro', symbol: '€' } },
    continents: ['Europe'],
    timezones: ['UTC-01:00', 'UTC'],
    car: { side: 'right' },
    idd: { root: '+3', suffixes: ['51'] },
  },
  {
    name: { common: 'Morocco', official: 'Kingdom of Morocco' },
    flags: { png: 'https://flagcdn.com/w320/ma.png', alt: 'Flag of Morocco' },
    cca2: 'MA',
    cca3: 'MAR',
    capital: ['Rabat'],
    region: 'Africa',
    subregion: 'Northern Africa',
    population: 36910558,
    languages: { ara: 'Arabic' },
    currencies: { MAD: { name: 'Moroccan dirham', symbol: 'د.م.' } },
    continents: ['Africa'],
  },
  {
    name: { common: 'New Zealand', official: 'New Zealand' },
    flags: { png: 'https://flagcdn.com/w320/nz.png', alt: 'Flag of New Zealand' },
    cca2: 'NZ',
    cca3: 'NZL',
    capital: ['Wellington'],
    region: 'Oceania',
    subregion: 'Australia and New Zealand',
    population: 5084300,
    languages: { eng: 'English' },
    currencies: { NZD: { name: 'New Zealand dollar', symbol: '$' } },
    continents: ['Oceania'],
  },
  {
    name: { common: 'Italy', official: 'Italian Republic' },
    flags: { png: 'https://flagcdn.com/w320/it.png', alt: 'Flag of Italy' },
    cca2: 'IT',
    cca3: 'ITA',
    capital: ['Rome'],
    region: 'Europe',
    subregion: 'Southern Europe',
    population: 59554023,
    languages: { ita: 'Italian' },
    currencies: { EUR: { name: 'Euro', symbol: '€' } },
    continents: ['Europe'],
  },
  {
    name: { common: 'Canada', official: 'Canada' },
    flags: { png: 'https://flagcdn.com/w320/ca.png', alt: 'Flag of Canada' },
    cca2: 'CA',
    cca3: 'CAN',
    capital: ['Ottawa'],
    region: 'Americas',
    subregion: 'North America',
    population: 38005238,
    languages: { eng: 'English', fra: 'French' },
    currencies: { CAD: { name: 'Canadian dollar', symbol: '$' } },
    continents: ['North America'],
  },
];

/** Lets pending promises, timers and React updates settle. */
export async function flush(times = 3) {
  for (let i = 0; i < times; i += 1) {
    await ReactTestRenderer.act(async () => {
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    });
  }
}

/** Returns the outermost element with the given testID (the composite component). */
export function byTestId(
  tree: ReactTestRenderer.ReactTestRenderer,
  testID: string,
): ReactTestRenderer.ReactTestInstance {
  const matches = tree.root.findAll((node) => node.props.testID === testID);
  if (matches.length === 0) {
    throw new Error(`No element found with testID "${testID}"`);
  }
  return matches[0];
}

export function queryByTestId(
  tree: ReactTestRenderer.ReactTestRenderer,
  testID: string,
): ReactTestRenderer.ReactTestInstance | null {
  const matches = tree.root.findAll((node) => node.props.testID === testID);
  return matches[0] ?? null;
}

export function hasText(
  tree: ReactTestRenderer.ReactTestRenderer,
  text: string,
): boolean {
  return tree.root
    .findAll((node) => typeof node.type === 'string')
    .some((node) =>
      node.children.some(
        (child) => typeof child === 'string' && child.includes(text),
      ),
    );
}
