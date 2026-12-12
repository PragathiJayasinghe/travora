import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import {
  AppText,
  CaptionText,
  EmptyState,
  ErrorState,
  LoadingIndicator,
  OfflineBanner,
  ScreenContainer,
  TextButton,
} from '@/components';
import { useGetAllCountriesQuery } from '@/features/countries/api/countriesApi';
import {
  selectFavoriteIds,
  toggleFavoriteAndPersist,
} from '@/features/countries/store/favoritesSlice';
import { selectJournalEntriesByCountry } from '@/features/journal/store/journalSlice';
import { selectIsUsingOfflineCache } from '@/features/profile/store/preferencesSlice';
import type { MainTabScreenProps } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { colors, layout, radius, spacing } from '@/theme';
import { FavouriteCountryCard } from '../components/FavouriteCountryCard';
import {
  FavouriteCountryItem,
  resolveFavouriteCountries,
} from '../selectors/favouritesSelectors';

type FavouritesScreenProps = MainTabScreenProps<'Favourites'>;

interface RemovedFavourite {
  cca3: string;
  name: string;
}

const ListSeparator: React.FC = () => <View style={styles.separator} />;

export const FavouritesScreen: React.FC<FavouritesScreenProps> = ({
  navigation,
}) => {
  const dispatch = useAppDispatch();
  const favoriteIds = useAppSelector(selectFavoriteIds);
  const journalEntries = useAppSelector(selectJournalEntriesByCountry);
  const isUsingOfflineCache = useAppSelector(selectIsUsingOfflineCache);

  const [lastRemoved, setLastRemoved] = useState<RemovedFavourite | null>(null);

  // Clear stale Undo banner if the country was re-added from another tab.
  useEffect(() => {
    if (lastRemoved && favoriteIds.includes(lastRemoved.cca3)) {
      setLastRemoved(null);
    }
  }, [favoriteIds, lastRemoved]);

  const {
    data: countries = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetAllCountriesQuery();

  const favouriteItems = useMemo(
    () => resolveFavouriteCountries(favoriteIds, countries, journalEntries),
    [countries, favoriteIds, journalEntries],
  );

  const handleOpenCountry = useCallback(
    (cca3: string) => {
      navigation.getParent()?.navigate('CountryDetails', { cca3 });
    },
    [navigation],
  );

  const handleOpenJournal = useCallback(
    (cca3: string) => {
      const hasNotes = (journalEntries[cca3]?.length ?? 0) > 0;
      navigation
        .getParent()
        ?.navigate('TravelJournal', { cca3, openComposer: !hasNotes });
    },
    [journalEntries, navigation],
  );

  const handleRemoveFavorite = useCallback(
    (cca3: string, name: string) => {
      dispatch(toggleFavoriteAndPersist(cca3));
      setLastRemoved({ cca3, name });
    },
    [dispatch],
  );

  const handleUndoRemove = useCallback(() => {
    if (!lastRemoved) {
      return;
    }
    dispatch(toggleFavoriteAndPersist(lastRemoved.cca3));
    setLastRemoved(null);
  }, [dispatch, lastRemoved]);

  const handleOpenAllJournals = useCallback(() => {
    navigation.getParent()?.navigate('AllJournals');
  }, [navigation]);

  const handleExploreDestinations = useCallback(() => {
    navigation.navigate('Explore');
  }, [navigation]);

  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  const renderItem = useCallback(
    ({ item }: { item: FavouriteCountryItem }) => (
      <FavouriteCountryCard
        item={item}
        onPressCountry={handleOpenCountry}
        onPressJournal={handleOpenJournal}
        onRemoveFavorite={handleRemoveFavorite}
      />
    ),
    [handleOpenCountry, handleOpenJournal, handleRemoveFavorite],
  );

  const savedCount = favouriteItems.length;
  const savedSubtitle =
    savedCount === 0
      ? 'Your saved destinations and travel memories.'
      : savedCount === 1
        ? '1 saved country with travel notes'
        : `${savedCount} saved countries with travel notes`;

  return (
    <ScreenContainer
      padded={false}
      edges={['top', 'left', 'right']}
      testID="favourites-tab-screen"
    >
      <View style={styles.headerBlock}>
        <View style={styles.headerRow}>
          <AppText variant="h1" color="textPrimary" accessibilityRole="header">
            Favourites
          </AppText>
          <TextButton
            label="All journals"
            leadingIcon="book-open"
            size="sm"
            onPress={handleOpenAllJournals}
            testID="favourites-all-journals-button"
          />
        </View>
        <CaptionText
          color="textSecondary"
          style={styles.subtitle}
          testID="favourites-count"
        >
          {savedSubtitle}
        </CaptionText>
      </View>

      <OfflineBanner
        visible={isUsingOfflineCache}
        message="You're offline. Showing cached favourites."
        onRetry={handleRefresh}
        style={styles.offlineBanner}
      />

      {lastRemoved ? (
        <View
          accessibilityRole="alert"
          style={styles.undoBanner}
          testID="favourites-undo-banner"
        >
          <AppText
            variant="bodySmall"
            color="textPrimary"
            numberOfLines={1}
            style={styles.undoText}
          >
            Removed {lastRemoved.name} from favourites
          </AppText>
          <TextButton
            label="Undo"
            size="sm"
            onPress={handleUndoRemove}
            testID="favourites-undo-button"
          />
        </View>
      ) : null}

      {isLoading && favoriteIds.length > 0 ? (
        <LoadingIndicator
          message="Loading your saved destinations..."
          style={styles.stateBlock}
        />
      ) : isError && countries.length === 0 && favoriteIds.length > 0 ? (
        <ErrorState
          title="Unable to load saved countries"
          message="Check your internet connection and try again."
          onRetry={handleRefresh}
          style={styles.stateBlock}
        />
      ) : (
        <FlatList
          data={favouriteItems}
          keyExtractor={(item) => item.cca3}
          renderItem={renderItem}
          ItemSeparatorComponent={ListSeparator}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon="heart"
              title="No favourites yet"
              description="Start exploring the world and save the destinations you'd love to visit."
              actionLabel="Explore destinations"
              onActionPress={handleExploreDestinations}
              style={styles.stateBlock}
            />
          }
          testID="favourites-list"
        />
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  headerBlock: {
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  subtitle: {
    marginTop: spacing.xs,
  },
  offlineBanner: {
    marginHorizontal: layout.screenPaddingHorizontal,
    marginBottom: spacing.md,
  },
  undoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: layout.screenPaddingHorizontal,
    marginBottom: spacing.md,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  undoText: {
    flex: 1,
    marginRight: spacing.sm,
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing.xs,
    paddingBottom: spacing['2xl'],
  },
  separator: {
    height: spacing.md,
  },
  stateBlock: {
    marginTop: spacing.xl,
  },
});
