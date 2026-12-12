import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import {
  AppCard,
  AppHeader,
  AppText,
  Divider,
  EmptyState,
  ErrorState,
  LoadingIndicator,
  OfflineBanner,
  PrimaryButton,
  ScreenContainer,
  SectionHeader,
  TextButton,
} from '@/components';
import { JournalEntryCard } from '@/features/journal/components/JournalEntryCard';
import {
  deleteJournalEntryAndPersist,
  selectJournalEntriesForCountry,
} from '@/features/journal/store/journalSlice';
import {
  PlaceCard,
  selectWishlistPlaces,
  toggleWishlistPlaceAndPersist,
  useGetPlacesByCountryQuery,
  VisitingPlace,
} from '@/features/places';
import { selectIsUsingOfflineCache } from '@/features/profile/store/preferencesSlice';
import type { RootStackScreenProps } from '@/navigation/types';
import { JournalEntry } from '@/storage/journalStorage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { layout, radius, spacing, useAppTheme } from '@/theme';
import { useGetCountryByCodeQuery } from '../api/countriesApi';
import { CountryHero } from '../components/CountryHero';
import { CountryIdentityCard } from '../components/CountryIdentityCard';
import { CountryInformationRow } from '../components/CountryInformationRow';
import { CountryOverviewCard } from '../components/CountryOverviewCard';
import {
  selectIsFavorite,
  toggleFavoriteAndPersist,
} from '../store/favoritesSlice';
import { CURATED_COUNTRY_IMAGES } from '../utils/countryFilters';
import {
  formatCurrencies,
  formatLanguages,
  formatPopulation,
  formatTimezones,
} from '../utils/countryFormatters';

type CountryDetailsScreenProps = RootStackScreenProps<'CountryDetails'>;

interface InfoRowItem {
  key: string;
  label: string;
  value: string;
  icon: React.ComponentProps<typeof Feather>['name'];
}

export const CountryDetailsScreen: React.FC<CountryDetailsScreenProps> = ({
  route,
  navigation,
}) => {
  const { cca3 } = route.params;
  const dispatch = useAppDispatch();
  const { colors } = useAppTheme();

  const isFavorite = useAppSelector((state) => selectIsFavorite(state, cca3));
  const isUsingOfflineCache = useAppSelector(selectIsUsingOfflineCache);
  const memories = useAppSelector((state) =>
    selectJournalEntriesForCountry(state, cca3),
  );
  const wishlistPlaces = useAppSelector(selectWishlistPlaces);
  const wishlistedIds = useMemo(
    () => new Set(wishlistPlaces.map((item) => item.id)),
    [wishlistPlaces],
  );
  const [showFavoritePrompt, setShowFavoritePrompt] = useState(false);

  const {
    data: country,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetCountryByCodeQuery(cca3);

  const {
    data: places = [],
    isLoading: isLoadingPlaces,
    isError: isPlacesError,
    refetch: refetchPlaces,
  } = useGetPlacesByCountryQuery(
    {
      cca3,
      countryName: country?.name ?? '',
      capital: country?.capital ?? undefined,
    },
    { skip: !country?.name },
  );

  // Dismiss the non-favourite journal notice automatically once saved.
  useEffect(() => {
    if (isFavorite && showFavoritePrompt) {
      setShowFavoritePrompt(false);
    }
  }, [isFavorite, showFavoritePrompt]);

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleToggleFavorite = useCallback(() => {
    dispatch(toggleFavoriteAndPersist(cca3));
  }, [cca3, dispatch]);

  const handleToggleWishlistPlace = useCallback(
    (place: VisitingPlace) => {
      dispatch(toggleWishlistPlaceAndPersist(place));
    },
    [dispatch],
  );

  const handleRefresh = useCallback(() => {
    refetch();
    if (country?.name) {
      refetchPlaces();
    }
  }, [country?.name, refetch, refetchPlaces]);

  const handleOpenJournal = useCallback(() => {
    if (!isFavorite) {
      setShowFavoritePrompt(true);
      return;
    }
    navigation.navigate('TravelJournal', { cca3 });
  }, [cca3, isFavorite, navigation]);

  const handleCreateFirstMemory = useCallback(() => {
    if (!isFavorite) {
      setShowFavoritePrompt(true);
      return;
    }
    navigation.navigate('TravelJournal', { cca3, openComposer: true });
  }, [cca3, isFavorite, navigation]);

  const handleEditMemory = useCallback(
    (entry: JournalEntry) => {
      if (!isFavorite) {
        setShowFavoritePrompt(true);
        return;
      }
      navigation.navigate('TravelJournal', { cca3, editEntryId: entry.id });
    },
    [cca3, isFavorite, navigation],
  );

  const handleDeleteMemory = useCallback(
    (entry: JournalEntry) => {
      Alert.alert(
        'Delete travel memory?',
        'Deleting this memory cannot be undone. Your country will remain in favourites.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: () => {
              dispatch(
                deleteJournalEntryAndPersist({ cca3, entryId: entry.id }),
              );
            },
          },
        ],
      );
    },
    [cca3, dispatch],
  );

  if (isLoading) {
    return (
      <ScreenContainer
        padded={false}
        edges={['top', 'bottom', 'left', 'right']}
        testID="country-details-screen"
      >
        <AppHeader showBackButton onBackPress={handleBack} />
        <LoadingIndicator
          fullScreen
          message="Loading country details..."
        />
      </ScreenContainer>
    );
  }

  if (isError || !country) {
    return (
      <ScreenContainer
        padded={false}
        edges={['top', 'bottom', 'left', 'right']}
        testID="country-details-screen"
      >
        <AppHeader
          title="Country Details"
          showBackButton
          onBackPress={handleBack}
          bordered
        />
        <View style={styles.errorContainer}>
          <ErrorState
            title="Could not load country details"
            message="Please check your internet connection and try again."
            onRetry={handleRefresh}
          />
        </View>
      </ScreenContainer>
    );
  }

  const infoRows: InfoRowItem[] = [
    {
      key: 'languages',
      label: 'Official Languages',
      value: formatLanguages(country.languages),
      icon: 'message-circle',
    },
    {
      key: 'currency',
      label: 'Currency',
      value: formatCurrencies(country.currencies),
      icon: 'credit-card',
    },
    {
      key: 'subregion',
      label: 'Subregion',
      value: country.subregion ?? 'Not available',
      icon: 'compass',
    },
    {
      key: 'code',
      label: 'Country Code',
      value: `${country.cca3} (${country.cca2})`,
      icon: 'tag',
    },
  ];

  if (country.drivingSide) {
    infoRows.push({
      key: 'driving',
      label: 'Driving Side',
      value: country.drivingSide,
      icon: 'navigation',
    });
  }

  if (country.callingCode) {
    infoRows.push({
      key: 'calling',
      label: 'Calling Code',
      value: country.callingCode,
      icon: 'phone',
    });
  }

  return (
    <ScreenContainer
      scrollable
      padded={false}
      edges={['bottom', 'left', 'right']}
      contentContainerStyle={styles.scrollContent}
      refreshControl={
        <RefreshControl
          refreshing={isFetching && !isLoading}
          onRefresh={handleRefresh}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
      testID="country-details-screen"
    >
      <CountryHero
        country={country}
        destinationImage={CURATED_COUNTRY_IMAGES[country.cca3]}
        isFavorite={isFavorite}
        onBackPress={handleBack}
        onToggleFavorite={handleToggleFavorite}
      />

      <View style={styles.body}>
        <CountryIdentityCard country={country} isFavorite={isFavorite} />

        <OfflineBanner
          visible={isUsingOfflineCache}
          message="You're offline. Showing cached country details."
          onRetry={handleRefresh}
          style={styles.offlineBanner}
        />

        {/* Country Overview 2-column grid */}
        <View style={styles.section}>
          <SectionHeader title="Country Overview" />
          <View style={styles.overviewGrid}>
            <View style={styles.overviewRow}>
              <CountryOverviewCard
                icon="map-pin"
                label="Capital City"
                value={country.capital ?? 'Not available'}
              />
              <CountryOverviewCard
                icon="globe"
                label="Region"
                value={country.region || 'Not available'}
                subtitle={country.subregion}
              />
            </View>
            <View style={styles.overviewRow}>
              <CountryOverviewCard
                icon="users"
                label="Population"
                value={formatPopulation(country.population)}
              />
              <CountryOverviewCard
                icon="clock"
                label="Time Zones"
                value={formatTimezones(country.timezones)}
              />
            </View>
          </View>
        </View>

        {/* Language & Currency section */}
        <View style={styles.section}>
          <SectionHeader title="Language & Currency" />
          <AppCard padding="lg" borderRadiusSize="lg" shadow="sm">
            {infoRows.map((row, index) => (
              <React.Fragment key={row.key}>
                <CountryInformationRow
                  label={row.label}
                  value={row.value}
                  icon={row.icon}
                />
                {index < infoRows.length - 1 ? <Divider /> : null}
              </React.Fragment>
            ))}
          </AppCard>
        </View>

        {/* Places to Visit section */}
        <View style={styles.section} testID="country-places-section">
          <SectionHeader
            title="Places to Visit"
            subtitle={
              places.length > 0
                ? `${places.length} top ${places.length === 1 ? 'spot' : 'spots'} to add to your wishlist`
                : `Top landmarks and attractions in ${country.name}`
            }
          />

          {isLoadingPlaces ? (
            <AppCard padding="md" borderRadiusSize="lg" shadow="sm">
              <LoadingIndicator message={`Finding places in ${country.name}...`} />
            </AppCard>
          ) : isPlacesError ? (
            <AppCard padding="md" borderRadiusSize="lg" shadow="sm">
              <ErrorState
                title="Could not load visiting places"
                message="Check your connection and try again."
                onRetry={refetchPlaces}
              />
            </AppCard>
          ) : places.length === 0 ? (
            <AppCard padding="md" borderRadiusSize="lg" shadow="sm">
              <EmptyState
                icon="map-pin"
                title="No places found yet"
                description={`We couldn't find attraction highlights for ${country.name} right now.`}
              />
            </AppCard>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.placesCarousel}
            >
              {places.map((place) => (
                <PlaceCard
                  key={place.id}
                  place={place}
                  variant="carousel"
                  isWishlisted={wishlistedIds.has(place.id)}
                  onToggleWishlist={handleToggleWishlistPlace}
                />
              ))}
            </ScrollView>
          )}
        </View>

        {/* Your Travel Memories section */}
        <View style={styles.section} testID="country-memories-section">
          <SectionHeader
            title="Your Travel Memories"
            subtitle={
              memories.length > 0
                ? memories.length === 1
                  ? '1 memory'
                  : `${memories.length} memories`
                : 'Your personal experiences in this country.'
            }
          />

          {memories.length === 0 ? (
            <AppCard padding="md" borderRadiusSize="lg" shadow="sm">
              <EmptyState
                icon="book-open"
                title="No memories yet"
                description="Your travel experiences will appear here when you add notes and photos."
                actionLabel="Create your first memory"
                onActionPress={handleCreateFirstMemory}
              />
            </AppCard>
          ) : (
            <View style={styles.memoriesList}>
              {memories.map((entry) => (
                <JournalEntryCard
                  key={entry.id}
                  entry={entry}
                  onEdit={handleEditMemory}
                  onDelete={handleDeleteMemory}
                />
              ))}
            </View>
          )}
        </View>

        {/* Personal Travel Journal entry point */}
        <View style={styles.journalSection}>
          {showFavoritePrompt && !isFavorite ? (
            <View
              accessibilityRole="alert"
              style={[
                styles.favoriteNotice,
                {
                  backgroundColor: colors.primarySoft,
                  borderColor: colors.secondary,
                },
              ]}
              testID="journal-favorite-required-notice"
            >
              <View style={styles.noticeRow}>
                <Feather
                  name="info"
                  size={18}
                  color={colors.primary}
                  style={styles.noticeIcon}
                />
                <AppText
                  variant="bodySmall"
                  color="textPrimary"
                  style={styles.noticeText}
                >
                  Save {country.name} to your favourites first to create
                  personal travel notes and photos.
                </AppText>
              </View>
              <TextButton
                label="Add to Favourites"
                leadingIcon="heart"
                size="sm"
                onPress={handleToggleFavorite}
                testID="journal-add-favorite-button"
              />
            </View>
          ) : null}

          <PrimaryButton
            label="Open Travel Journal"
            leadingIcon="book-open"
            size="lg"
            fullWidth
            onPress={handleOpenJournal}
            accessibilityHint={
              isFavorite
                ? `Opens your personal travel journal for ${country.name}`
                : 'Requires saving this country to favourites first'
            }
            testID="open-travel-journal-button"
          />
        </View>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: spacing['2xl'],
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  body: {
    paddingHorizontal: layout.screenPaddingHorizontal,
  },
  offlineBanner: {
    marginTop: spacing.md,
  },
  section: {
    marginTop: spacing.xl,
  },
  overviewGrid: {
    gap: spacing.md,
  },
  overviewRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  memoriesList: {
    gap: spacing.md,
  },
  placesCarousel: {
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  journalSection: {
    marginTop: spacing.xl,
    gap: spacing.md,
  },
  favoriteNotice: {
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.xs,
  },
  noticeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  noticeIcon: {
    marginRight: spacing.sm,
    marginTop: 2,
  },
  noticeText: {
    flex: 1,
  },
});
