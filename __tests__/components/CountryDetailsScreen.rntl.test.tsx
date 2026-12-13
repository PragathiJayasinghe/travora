import React from 'react';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { countriesApi } from '@/features/countries/api/countriesApi';
import { CountryDetailsScreen } from '@/features/countries/screens/CountryDetailsScreen';
import { hydrateJournal } from '@/features/journal/store/journalSlice';
import { placesApi } from '@/features/places';
import type { RootStackScreenProps } from '@/navigation/types';
import { AppStore, createAppStore } from '@/store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { renderWithProviders } from '../../test/renderWithProviders';
import { mockResponse, SAMPLE_REST_COUNTRIES } from '../../test/testUtils';

const mockedAsyncStorage = AsyncStorage as jest.Mocked<typeof AsyncStorage>;
const fetchMock = jest.fn();

let activeStore: AppStore | undefined;

function createMockDetailsProps(
  cca3 = 'JPN',
): RootStackScreenProps<'CountryDetails'> {
  return {
    navigation: {
      navigate: jest.fn(),
      goBack: jest.fn(),
      canGoBack: jest.fn(() => true),
    } as unknown as RootStackScreenProps<'CountryDetails'>['navigation'],
    route: {
      key: 'CountryDetails-test',
      name: 'CountryDetails',
      params: { cca3 },
    },
  };
}

beforeEach(() => {
  jest.clearAllMocks();
  fetchMock.mockReset();
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  fetchMock.mockImplementation((input: string | Request) => {
    const url = typeof input === 'string' ? input : input.url;
    if (url.includes('apicountries.com/alpha/JPN')) {
      return Promise.resolve(mockResponse({ body: SAMPLE_REST_COUNTRIES[0] }));
    }
    return Promise.resolve(mockResponse({ status: 404, body: {} }));
  });
});

afterEach(() => {
  if (activeStore) {
    activeStore.dispatch(countriesApi.util.resetApiState());
    activeStore.dispatch(placesApi.util.resetApiState());
    activeStore = undefined;
  }
});

describe('CountryDetailsScreen (RNTL)', () => {
  it('displays country info, saved travel memories, and toggles favourite state in Redux', async () => {
    mockedAsyncStorage.getItem.mockImplementation((key: string) => {
      if (key === '@travora/journal_entries') {
        return Promise.resolve(
          JSON.stringify({
            JPN: [
              {
                id: 'rntl-mem-1',
                cca3: 'JPN',
                note: 'Morning ramen in Shinjuku before catching the Shinkansen.',
                location: 'Tokyo',
                createdAt: '2026-12-10T09:00:00.000Z',
                updatedAt: '2026-12-10T09:00:00.000Z',
              },
            ],
          }),
        );
      }
      return Promise.resolve(null);
    });

    const store = createAppStore();
    activeStore = store;
    await store.dispatch(hydrateJournal());

    await renderWithProviders(
      <CountryDetailsScreen {...createMockDetailsProps('JPN')} />,
      { store, withNavigation: true },
    );

    // Wait for country details to load from RTK Query
    expect(await screen.findByText('Japan')).toBeTruthy();
    expect(screen.getByText('Tokyo')).toBeTruthy();
    expect(screen.getByText('Japanese')).toBeTruthy();
    expect(screen.getByText('Your Travel Memories')).toBeTruthy();
    expect(
      screen.getByText(
        'Morning ramen in Shinjuku before catching the Shinkansen.',
      ),
    ).toBeTruthy();

    // Toggle favourite button via accessible label
    const favButton = screen.getByLabelText('Add Japan to favourites');
    await fireEvent.press(favButton);

    await waitFor(() => {
      expect(store.getState().favorites.ids).toContain('JPN');
    });
    expect(screen.getByLabelText('Remove Japan from favourites')).toBeTruthy();
  });
});
