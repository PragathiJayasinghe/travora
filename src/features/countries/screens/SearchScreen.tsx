import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {
  AppText,
  CaptionText,
  EmptyState,
  ErrorState,
  LoadingIndicator,
  OfflineBanner,
  ScreenContainer,
  SearchInput,
} from '@/components';
import { selectIsUsingOfflineCache } from '@/features/profile/store/preferencesSlice';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import type { MainTabScreenProps } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { colors, layout, spacing } from '@/theme';
import { useGetAllCountriesQuery } from '../api/countriesApi';
import { ExploreCountryCard } from '../components/ExploreCountryCard';
import { RegionFilterChip } from '../components/RegionFilterChip';
import {
  selectFavoriteIds,
  toggleFavoriteAndPersist,
} from '../store/favoritesSlice';
import { Country } from '../types/country.types';
import {
  CURATED_COUNTRY_IMAGES,
  filterCountries,
  REGION_FILTER_OPTIONS,
  RegionFilterOption,
} from '../utils/countryFilters';

type SearchScreenProps = MainTabScreenProps<'Search'>;

export const SearchScreen: React.FC<SearchScreenProps> = ({
  route,
  navigation,
}) => {
  const dispatch = useAppDispatch();
  const favoriteIds = useAppSelector(selectFavoriteIds);
  const isUsingOfflineCache = useAppSelector(selectIsUsingOfflineCache);

  const [query, setQuery] = useState(route.params?.query ?? '');
  const [selectedRegion, setSelectedRegion] = useState<RegionFilterOption>(
    route.params?.region ?? 'All',
  );

  // Sync incoming navigation params (e.g. tapping a region card or Search bar on Explore).
  useEffect(() => {
    if (route.params?.region !== undefined) {
      setSelectedRegion(route.params.region);
    }
    if (route.params?.query !== undefined) {
      setQuery(route.params.query);
    }
  }, [route.params?.query, route.params?.region]);

  const debouncedQuery = useDebouncedValue(query, 200);

  const {
    data: countries = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetAllCountriesQuery();

  const filteredCountries = useMemo(
    () => filterCountries(countries, debouncedQuery, selectedRegion),
    [countries, debouncedQuery, selectedRegion],
  );

  const handleSelectCountry = useCallback(
    (cca3: string) => {
      navigation.getParent()?.navigate('CountryDetails', { cca3 });
    },
    [navigation],
  );

  const handleToggleFavorite = useCallback(
    (cca3: string) => {
      dispatch(toggleFavoriteAndPersist(cca3));
    },
    [dispatch],
  );

  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  const handleResetFilters = useCallback(() => {
    setQuery('');
    setSelectedRegion('All');
  }, []);

  const renderCountryItem = useCallback(
    ({ item }: { item: Country }) => (
      <View style={styles.gridItem}>
        <ExploreCountryCard
          country={item}
          destinationImage={CURATED_COUNTRY_IMAGES[item.cca3]}
          isFavorite={favoriteIds.includes(item.cca3)}
          onToggleFavorite={handleToggleFavorite}
          onPress={handleSelectCountry}
        />
      </View>
    ),
    [favoriteIds, handleSelectCountry, handleToggleFavorite],
  );

  const countLabel =
    filteredCountries.length === 1
      ? '1 country'
      : `${filteredCountries.length} countries`;

  return (
    <ScreenContainer
      padded={false}
      edges={['top', 'left', 'right']}
      testID="search-tab-screen"
    >
      <View style={styles.headerBlock}>
        <AppText variant="h1" color="textPrimary" accessibilityRole="header">
          Discover countries
        </AppText>
        <CaptionText color="textSecondary" style={styles.subtitle}>
          Find your next destination
        </CaptionText>

        <SearchInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search by country name..."
          containerStyle={styles.searchBar}
          testID="discover-search-input"
        />

        <OfflineBanner
          visible={isUsingOfflineCache}
          message="You're offline. Searching cached countries."
          onRetry={handleRefresh}
          style={styles.offlineBanner}
        />
      </View>

      <View style={styles.chipsWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsContent}
          keyboardShouldPersistTaps="handled"
        >
          {REGION_FILTER_OPTIONS.map((region) => (
            <RegionFilterChip
              key={region}
              label={region}
              selected={selectedRegion === region}
              onPress={setSelectedRegion}
            />
          ))}
        </ScrollView>
      </View>

      {isLoading ? (
        <LoadingIndicator
          message="Loading countries..."
          style={styles.stateBlock}
        />
      ) : isError ? (
        <ErrorState
          title="Unable to load countries"
          message="Check your internet connection and try again."
          onRetry={handleRefresh}
          style={styles.stateBlock}
        />
      ) : (
        <FlatList
          data={filteredCountries}
          keyExtractor={(item) => item.cca3}
          numColumns={2}
          renderItem={renderCountryItem}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={7}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          ListHeaderComponent={
            filteredCountries.length > 0 ? (
              <View style={styles.resultsHeader}>
                <CaptionText
                  color="textSecondary"
                  testID="discover-results-count"
                >
                  {countLabel}
                </CaptionText>
              </View>
            ) : undefined
          }
          ListEmptyComponent={
            <EmptyState
              icon="search"
              title="No countries found"
              description="Try another country name or change your selected region."
              actionLabel="Reset filters"
              onActionPress={handleResetFilters}
              style={styles.stateBlock}
            />
          }
          testID="discover-country-list"
        />
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  headerBlock: {
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing.md,
  },
  subtitle: {
    marginTop: spacing.xs,
  },
  searchBar: {
    marginTop: spacing.md,
  },
  offlineBanner: {
    marginTop: spacing.sm,
  },
  chipsWrapper: {
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  chipsContent: {
    paddingHorizontal: layout.screenPaddingHorizontal,
    gap: spacing.sm,
  },
  resultsHeader: {
    marginBottom: spacing.md,
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing.xs,
    paddingBottom: spacing['2xl'],
  },
  columnWrapper: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  gridItem: {
    flex: 1,
    maxWidth: '48.5%',
  },
  stateBlock: {
    marginTop: spacing.xl,
  },
});
