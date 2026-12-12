import React, { useCallback, useMemo } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import {
  AppCard,
  AppHeader,
  AppText,
  CaptionText,
  Divider,
  EmptyState,
  OfflineBanner,
  ScreenContainer,
} from '@/components';
import { useGetAllCountriesQuery } from '@/features/countries/api/countriesApi';
import { selectFavoriteIds } from '@/features/countries/store/favoritesSlice';
import { selectIsUsingOfflineCache } from '@/features/profile/store/preferencesSlice';
import type { RootStackScreenProps } from '@/navigation/types';
import { useAppSelector } from '@/store/hooks';
import { layout, spacing } from '@/theme';
import { JournalSummaryCard } from '../components/JournalSummaryCard';
import {
  buildCountryJournalSummaries,
  CountryJournalSummary,
  getJournalTotals,
} from '../selectors/journalSelectors';
import { selectJournalEntriesByCountry } from '../store/journalSlice';

type AllJournalsScreenProps = RootStackScreenProps<'AllJournals'>;

const ListSeparator: React.FC = () => <View style={styles.separator} />;

export const AllJournalsScreen: React.FC<AllJournalsScreenProps> = ({
  navigation,
}) => {
  const entriesByCountry = useAppSelector(selectJournalEntriesByCountry);
  const favoriteIds = useAppSelector(selectFavoriteIds);
  const isUsingOfflineCache = useAppSelector(selectIsUsingOfflineCache);

  const { data: countries = [], refetch } = useGetAllCountriesQuery();

  const summaries = useMemo(
    () =>
      buildCountryJournalSummaries(entriesByCountry, countries, favoriteIds),
    [countries, entriesByCountry, favoriteIds],
  );

  const totals = useMemo(() => getJournalTotals(summaries), [summaries]);

  const handleOpenSummary = useCallback(
    (summary: CountryJournalSummary) => {
      if (summary.isFavorite) {
        navigation.navigate('TravelJournal', { cca3: summary.cca3 });
      } else {
        navigation.navigate('CountryDetails', { cca3: summary.cca3 });
      }
    },
    [navigation],
  );

  const handleGoToFavourites = useCallback(() => {
    navigation.navigate('MainTabs', { screen: 'Favourites' });
  }, [navigation]);

  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  const renderItem = useCallback(
    ({ item }: { item: CountryJournalSummary }) => (
      <JournalSummaryCard summary={item} onPress={handleOpenSummary} />
    ),
    [handleOpenSummary],
  );

  return (
    <ScreenContainer
      padded={false}
      edges={['top', 'bottom', 'left', 'right']}
      testID="all-journals-screen"
    >
      <AppHeader
        title="Travel Journals"
        subtitle={
          totals.notesCount > 0
            ? `${totals.notesCount} ${totals.notesCount === 1 ? 'memory' : 'memories'} across ${totals.countriesCount} ${totals.countriesCount === 1 ? 'country' : 'countries'}`
            : 'Your personal travel diary'
        }
        showBackButton
        onBackPress={navigation.goBack}
        bordered
      />

      <OfflineBanner
        visible={isUsingOfflineCache}
        message="You're offline. Your saved travel journals remain available."
        onRetry={handleRefresh}
        style={styles.offlineBanner}
      />

      <FlatList
        data={summaries}
        keyExtractor={(item) => item.cca3}
        renderItem={renderItem}
        ItemSeparatorComponent={ListSeparator}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          summaries.length > 0 ? (
            <AppCard
              padding="md"
              borderRadiusSize="lg"
              shadow="sm"
              style={styles.statsCard}
            >
              <View style={styles.statsRow} testID="all-journals-stats">
                <View style={styles.statCell}>
                  <AppText variant="h2" color="primary">
                    {totals.countriesCount}
                  </AppText>
                  <CaptionText color="textSecondary">
                    {totals.countriesCount === 1 ? 'Country' : 'Countries'}
                  </CaptionText>
                </View>

                <Divider orientation="vertical" />

                <View style={styles.statCell}>
                  <AppText variant="h2" color="textPrimary">
                    {totals.notesCount}
                  </AppText>
                  <CaptionText color="textSecondary">
                    {totals.notesCount === 1 ? 'Memory' : 'Memories'}
                  </CaptionText>
                </View>

                <Divider orientation="vertical" />

                <View style={styles.statCell}>
                  <AppText variant="h2" color="accent">
                    {totals.photosCount}
                  </AppText>
                  <CaptionText color="textSecondary">
                    {totals.photosCount === 1 ? 'Photo' : 'Photos'}
                  </CaptionText>
                </View>
              </View>
            </AppCard>
          ) : undefined
        }
        ListEmptyComponent={
          <EmptyState
            icon="book-open"
            title="No travel journals yet"
            description="Save a favourite country and record your personal notes and photos to build your travel diary."
            actionLabel="Go to Favourites"
            onActionPress={handleGoToFavourites}
            style={styles.emptyState}
          />
        }
        testID="all-journals-list"
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  offlineBanner: {
    marginHorizontal: layout.screenPaddingHorizontal,
    marginTop: spacing.md,
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing.lg,
    paddingBottom: spacing['2xl'],
  },
  statsCard: {
    marginBottom: spacing.lg,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  separator: {
    height: spacing.md,
  },
  emptyState: {
    marginTop: spacing.xl,
  },
});
