import React, { useCallback, useMemo, useState } from 'react';
import {
  ImageSourcePropType,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import {
  CaptionText,
  EmptyState,
  ErrorState,
  LoadingIndicator,
  OfflineBanner,
  ScreenContainer,
  SearchInput,
  SectionHeader,
  TextButton,
} from '@/components';
import { selectCurrentUser } from '@/features/auth';
import { selectIsUsingOfflineCache } from '@/features/profile/store/preferencesSlice';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import type { MainTabScreenProps } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing, useAppTheme } from '@/theme';
import {
  selectFeaturedCountry,
  selectPopularCountries,
  selectRegionSummaries,
  useGetAllCountriesQuery,
} from '../api/countriesApi';
import { ExploreCountryCard } from '../components/ExploreCountryCard';
import { ExploreFeaturedCard } from '../components/ExploreFeaturedCard';
import { ExploreHeader } from '../components/ExploreHeader';
import { PopularCountriesSection } from '../components/PopularCountriesSection';
import { RegionCard } from '../components/RegionCard';
import { RegionFilterChip } from '../components/RegionFilterChip';
import {
  selectFavoriteIds,
  toggleFavoriteAndPersist,
} from '../store/favoritesSlice';
import { Country, RegionName, RegionSummary } from '../types/country.types';
import {
  CURATED_COUNTRY_IMAGES,
  filterCountries,
  REGION_FILTER_OPTIONS,
  RegionFilterOption,
} from '../utils/countryFilters';

const FEATURED_DESTINATION_IMAGE: ImageSourcePropType = require('../../../../assets/images/featured-japan.jpg');

type HomeScreenProps = MainTabScreenProps<'Explore'>;

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const { colors } = useAppTheme();
  const reducedMotion = useReducedMotion();
  const user = useAppSelector(selectCurrentUser);
  const favoriteIds = useAppSelector(selectFavoriteIds);
  const isUsingOfflineCache = useAppSelector(selectIsUsingOfflineCache);

  const [query, setQuery] = useState('');
  const [selectedRegion, setSelectedRegion] =
    useState<RegionFilterOption>('All');
  const [showAllCountries, setShowAllCountries] = useState(false);

  const debouncedQuery = useDebouncedValue(query, 200);

  const {
    data: countries = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetAllCountriesQuery();

  const isFiltering =
    debouncedQuery.trim().length > 0 ||
    selectedRegion !== 'All' ||
    showAllCountries;

  const filteredCountries = useMemo(
    () => filterCountries(countries, debouncedQuery, selectedRegion),
    [countries, debouncedQuery, selectedRegion],
  );

  const filteredRows = useMemo(() => {
    const rows: Country[][] = [];
    for (let i = 0; i < filteredCountries.length; i += 2) {
      rows.push(filteredCountries.slice(i, i + 2));
    }
    return rows;
  }, [filteredCountries]);

  const featuredCountry = useMemo(
    () => selectFeaturedCountry(countries),
    [countries],
  );

  const popularCountries = useMemo(
    () => selectPopularCountries(countries),
    [countries],
  );

  const regionSummaries = useMemo(
    () => selectRegionSummaries(countries),
    [countries],
  );

  const regionRows = useMemo(() => {
    const rows: RegionSummary[][] = [];
    for (let i = 0; i < regionSummaries.length; i += 2) {
      rows.push(regionSummaries.slice(i, i + 2));
    }
    return rows;
  }, [regionSummaries]);

  const handleOpenProfile = useCallback(() => {
    navigation.navigate('Profile');
  }, [navigation]);

  const handleSeeAllCountries = useCallback(() => {
    setShowAllCountries(true);
  }, []);

  const handleSelectRegionChip = useCallback((region: RegionFilterOption) => {
    setSelectedRegion(region);
    if (region === 'All') {
      setShowAllCountries(false);
    }
  }, []);

  const handleSelectRegionCard = useCallback((region: RegionName) => {
    setSelectedRegion(region);
    setShowAllCountries(false);
  }, []);

  const handleResetFilters = useCallback(() => {
    setQuery('');
    setSelectedRegion('All');
    setShowAllCountries(false);
  }, []);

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

  const countLabel =
    filteredCountries.length === 1
      ? '1 country'
      : `${filteredCountries.length} countries`;

  return (
    <ScreenContainer
      scrollable
      edges={['top', 'left', 'right']}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={isFetching && !isLoading}
          onRefresh={handleRefresh}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
      testID="home-screen"
    >
      <ExploreHeader user={user} onProfilePress={handleOpenProfile} />

      <OfflineBanner
        visible={isUsingOfflineCache}
        message="You're offline. Showing cached country info."
        onRetry={handleRefresh}
        style={styles.offlineBanner}
      />

      <SearchInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search countries, capitals, or regions..."
        containerStyle={styles.searchBar}
        testID="discover-search-input"
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsContent}
        style={styles.chipsScroll}
        keyboardShouldPersistTaps="handled"
      >
        {REGION_FILTER_OPTIONS.map((region) => (
          <RegionFilterChip
            key={region}
            label={region}
            selected={selectedRegion === region}
            onPress={handleSelectRegionChip}
          />
        ))}
      </ScrollView>

      {isLoading ? (
        <LoadingIndicator
          message="Discovering countries around the world..."
          style={styles.stateBlock}
        />
      ) : isError ? (
        <ErrorState
          title="Unable to load destinations"
          message="Check your internet connection and try again to explore countries."
          onRetry={handleRefresh}
          style={styles.stateBlock}
        />
      ) : countries.length === 0 ? (
        <EmptyState
          icon="globe"
          title="No destinations available"
          description="We could not find any countries right now. Pull down or tap retry to refresh."
          actionLabel="Refresh"
          onActionPress={handleRefresh}
          style={styles.stateBlock}
        />
      ) : isFiltering ? (
        <View style={styles.resultsSection} testID="discover-country-list">
          <View style={styles.resultsHeader}>
            <CaptionText color="textSecondary" testID="discover-results-count">
              {countLabel}
            </CaptionText>
            <TextButton
              label="Back to highlights"
              size="sm"
              onPress={handleResetFilters}
              testID="explore-reset-filters-button"
            />
          </View>

          {filteredCountries.length === 0 ? (
            <EmptyState
              icon="search"
              title="No countries found"
              description="Try another country name or change your selected region."
              actionLabel="Reset filters"
              onActionPress={handleResetFilters}
              style={styles.stateBlock}
            />
          ) : (
            <View style={styles.countryGrid}>
              {filteredRows.map((row) => (
                <View
                  key={row.map((item) => item.cca3).join('-')}
                  style={styles.countryRow}
                >
                  {row.map((country) => (
                    <View key={country.cca3} style={styles.gridItem}>
                      <ExploreCountryCard
                        country={country}
                        destinationImage={CURATED_COUNTRY_IMAGES[country.cca3]}
                        isFavorite={favoriteIds.includes(country.cca3)}
                        onToggleFavorite={handleToggleFavorite}
                        onPress={handleSelectCountry}
                      />
                    </View>
                  ))}
                  {row.length === 1 ? <View style={styles.spacer} /> : null}
                </View>
              ))}
            </View>
          )}
        </View>
      ) : (
        <>
          {featuredCountry ? (
            <Animated.View
              entering={reducedMotion ? undefined : FadeInDown.duration(320)}
              style={styles.section}
            >
              <SectionHeader title="Featured Destination" />
              <ExploreFeaturedCard
                country={featuredCountry}
                imageSource={FEATURED_DESTINATION_IMAGE}
                isFavorite={favoriteIds.includes(featuredCountry.cca3)}
                onToggleFavorite={handleToggleFavorite}
                onPress={handleSelectCountry}
              />
            </Animated.View>
          ) : null}

          <PopularCountriesSection
            countries={popularCountries}
            favoriteIds={favoriteIds}
            onSelectCountry={handleSelectCountry}
            onToggleFavorite={handleToggleFavorite}
            onSeeAll={handleSeeAllCountries}
          />

          <View style={styles.section}>
            <SectionHeader title="Explore by Region" />
            <View style={styles.regionGrid}>
              {regionRows.map((row) => (
                <View
                  key={row.map((item) => item.region).join('-')}
                  style={styles.regionRow}
                >
                  {row.map((summary) => (
                    <RegionCard
                      key={summary.region}
                      summary={summary}
                      onPress={handleSelectRegionCard}
                    />
                  ))}
                  {row.length === 1 ? <View style={styles.spacer} /> : null}
                </View>
              ))}
            </View>
          </View>
        </>
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.md,
    paddingBottom: spacing['2xl'],
  },
  offlineBanner: {
    marginBottom: spacing.md,
  },
  searchBar: {
    marginBottom: spacing.sm,
  },
  chipsScroll: {
    marginTop: spacing.xs,
    marginBottom: spacing.xs,
  },
  chipsContent: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  resultsSection: {
    marginTop: spacing.md,
  },
  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  countryGrid: {
    gap: spacing.md,
  },
  countryRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  gridItem: {
    flex: 1,
  },
  section: {
    marginTop: spacing.lg,
  },
  stateBlock: {
    marginTop: spacing.xl,
  },
  regionGrid: {
    gap: spacing.md,
  },
  regionRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  spacer: {
    flex: 1,
  },
});
