import ReactTestRenderer from 'react-test-renderer';
import type { ApiCountryItem } from '@/features/countries/types/country.types';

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

export const SAMPLE_REST_COUNTRIES: ApiCountryItem[] = [
  {
    name: 'Japan',
    nativeName: '日本',
    flags: { png: 'https://flagcdn.com/w320/jp.png' },
    alpha2Code: 'JP',
    alpha3Code: 'JPN',
    capital: 'Tokyo',
    region: 'Asia',
    subregion: 'Eastern Asia',
    population: 125836021,
    languages: [{ name: 'Japanese' }],
    currencies: [{ code: 'JPY', name: 'Japanese yen', symbol: '¥' }],
    timezones: ['UTC+09:00'],
    callingCodes: ['81'],
  },
  {
    name: 'Iceland',
    nativeName: 'Ísland',
    flags: { png: 'https://flagcdn.com/w320/is.png' },
    alpha2Code: 'IS',
    alpha3Code: 'ISL',
    capital: 'Reykjavik',
    region: 'Europe',
    subregion: 'Northern Europe',
    population: 366425,
    languages: [{ name: 'Icelandic' }],
    currencies: [{ code: 'ISK', name: 'Icelandic króna', symbol: 'kr' }],
    timezones: ['UTC'],
    callingCodes: ['354'],
  },
  {
    name: 'Portugal',
    nativeName: 'Portugal',
    flags: { png: 'https://flagcdn.com/w320/pt.png' },
    alpha2Code: 'PT',
    alpha3Code: 'PRT',
    capital: 'Lisbon',
    region: 'Europe',
    subregion: 'Southern Europe',
    population: 10305564,
    languages: [{ name: 'Portuguese' }],
    currencies: [{ code: 'EUR', name: 'Euro', symbol: '€' }],
    timezones: ['UTC-01:00', 'UTC'],
    callingCodes: ['351'],
  },
  {
    name: 'Morocco',
    nativeName: 'المغرب',
    flags: { png: 'https://flagcdn.com/w320/ma.png' },
    alpha2Code: 'MA',
    alpha3Code: 'MAR',
    capital: 'Rabat',
    region: 'Africa',
    subregion: 'Northern Africa',
    population: 36910558,
    languages: [{ name: 'Arabic' }],
    currencies: [{ code: 'MAD', name: 'Moroccan dirham', symbol: 'د.م.' }],
    timezones: ['UTC'],
    callingCodes: ['212'],
  },
  {
    name: 'New Zealand',
    nativeName: 'New Zealand',
    flags: { png: 'https://flagcdn.com/w320/nz.png' },
    alpha2Code: 'NZ',
    alpha3Code: 'NZL',
    capital: 'Wellington',
    region: 'Oceania',
    subregion: 'Australia and New Zealand',
    population: 5084300,
    languages: [{ name: 'English' }],
    currencies: [{ code: 'NZD', name: 'New Zealand dollar', symbol: '$' }],
    timezones: ['UTC+12:00'],
    callingCodes: ['64'],
  },
  {
    name: 'Italy',
    nativeName: 'Italia',
    flags: { png: 'https://flagcdn.com/w320/it.png' },
    alpha2Code: 'IT',
    alpha3Code: 'ITA',
    capital: 'Rome',
    region: 'Europe',
    subregion: 'Southern Europe',
    population: 59554023,
    languages: [{ name: 'Italian' }],
    currencies: [{ code: 'EUR', name: 'Euro', symbol: '€' }],
    timezones: ['UTC+01:00'],
    callingCodes: ['39'],
  },
  {
    name: 'Canada',
    nativeName: 'Canada',
    flags: { png: 'https://flagcdn.com/w320/ca.png' },
    alpha2Code: 'CA',
    alpha3Code: 'CAN',
    capital: 'Ottawa',
    region: 'Americas',
    subregion: 'North America',
    population: 38005238,
    languages: [{ name: 'English' }, { name: 'French' }],
    currencies: [{ code: 'CAD', name: 'Canadian dollar', symbol: '$' }],
    timezones: ['UTC-08:00', 'UTC-05:00'],
    callingCodes: ['1'],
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
