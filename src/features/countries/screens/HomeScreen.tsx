import React, { useCallback, useMemo } from 'react';
import {
  ImageSourcePropType,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import {
  EmptyState,
  ErrorState,
  LoadingIndicator,
  OfflineBanner,
  ScreenContainer,
  SearchInput,
  SectionHeader,
} from '@/components';
import { selectCurrentUser } from '@/features/auth';
import { selectIsUsingOfflineCache } from '@/features/profile/store/preferencesSlice';
import type { MainTabScreenProps } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { colors, spacing } from '@/theme';
import {
  selectFeaturedCountry,
  selectPopularCountries,
  selectRegionSummaries,
  useGetAllCountriesQuery,
} from '../api/countriesApi';
import { ExploreFeaturedCard } from '../components/ExploreFeaturedCard';
import { ExploreHeader } from '../components/ExploreHeader';
import { PopularCountriesSection } from '../components/PopularCountriesSection';
import { RegionCard } from '../components/RegionCard';
import {
  selectFavoriteIds,
  toggleFavoriteAndPersist,
} from '../store/favoritesSlice';
import { RegionName, RegionSummary } from '../types/country.types';

const FEATURED_DESTINATION_IMAGE: ImageSourcePropType = require('../../../../assets/images/featured-japan.jpg');

type HomeScreenProps = MainTabScreenProps<'Explore'>;

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const favoriteIds = useAppSelector(selectFavoriteIds);
  const isUsingOfflineCache = useAppSelector(selectIsUsingOfflineCache);

  const {
    data: countries = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetAllCountriesQuery();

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

  const handleOpenSearch = useCallback(() => {
    navigation.navigate('Search', {});
  }, [navigation]);

  const handleSelectRegion = useCallback(
    (region: RegionName) => {
      navigation.navigate('Search', { region });
    },
    [navigation],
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

      <Pressable
        onPress={handleOpenSearch}
        accessibilityRole="button"
        accessibilityLabel="Search countries, capitals, or regions"
        testID="explore-search-trigger"
        style={styles.searchTrigger}
      >
        <View pointerEvents="none">
          <SearchInput
            editable={false}
            placeholder="Search countries, capitals, or regions..."
          />
        </View>
      </Pressable>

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
      ) : (
        <>
          {featuredCountry ? (
            <View style={styles.section}>
              <SectionHeader title="Featured Destination" />
              <ExploreFeaturedCard
                country={featuredCountry}
                imageSource={FEATURED_DESTINATION_IMAGE}
                isFavorite={favoriteIds.includes(featuredCountry.cca3)}
                onToggleFavorite={handleToggleFavorite}
                onPress={handleSelectCountry}
              />
            </View>
          ) : null}

          <PopularCountriesSection
            countries={popularCountries}
            favoriteIds={favoriteIds}
            onSelectCountry={handleSelectCountry}
            onToggleFavorite={handleToggleFavorite}
            onSeeAll={handleOpenSearch}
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
                      onPress={handleSelectRegion}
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
  searchTrigger: {
    marginBottom: spacing.xs,
  },
  section: {
    marginTop: spacing.xl,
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
