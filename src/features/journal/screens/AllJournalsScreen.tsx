import React, { useCallback, useMemo } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import {
  AppCard,
  AppText,
  CaptionText,
  Divider,
  EmptyState,
  IconButton,
  OfflineBanner,
  ScreenContainer,
} from '@/components';
import { useGetAllCountriesQuery } from '@/features/countries/api/countriesApi';
import { selectFavoriteIds } from '@/features/countries/store/favoritesSlice';
import { selectIsUsingOfflineCache } from '@/features/profile/store/preferencesSlice';
import type { MainTabScreenProps } from '@/navigation/types';
import { useAppSelector } from '@/store/hooks';
import { layout, spacing } from '@/theme';
import { JournalSummaryCard } from '../components/JournalSummaryCard';
import {
  buildCountryJournalSummaries,
  CountryJournalSummary,
  getJournalTotals,
} from '../selectors/journalSelectors';
import { selectJournalEntriesByCountry } from '../store/journalSlice';

type AllJournalsScreenProps = MainTabScreenProps<'Journals'>;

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
      navigation.getParent()?.navigate('TravelJournal', {
        cca3: summary.cca3,
      });
    },
    [navigation],
  );

  const handleAddJournalPress = useCallback(() => {
    navigation.getParent()?.navigate('TravelJournal', {
      openComposer: true,
    });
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

  const subtitle =
    totals.notesCount > 0
      ? `${totals.notesCount} ${totals.notesCount === 1 ? 'memory' : 'memories'} across ${totals.countriesCount} ${totals.countriesCount === 1 ? 'country' : 'countries'}`
      : 'Your personal travel diary';

  return (
    <ScreenContainer
      padded={false}
      edges={['top', 'left', 'right']}
      testID="all-journals-screen"
    >
      <View style={styles.headerBlock}>
        <View style={styles.headerRow}>
          <View style={styles.headerText}>
            <AppText
              variant="h1"
              color="textPrimary"
              accessibilityRole="header"
            >
              Travel Journals
            </AppText>
            <CaptionText color="textSecondary" style={styles.subtitle}>
              {subtitle}
            </CaptionText>
          </View>
          <IconButton
            icon="plus"
            variant="tinted"
            size="md"
            onPress={handleAddJournalPress}
            accessibilityLabel="Add new travel journal"
            testID="all-journals-add-button"
          />
        </View>
      </View>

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
            description="Record your personal travel notes and photos for any country to build your travel diary."
            actionLabel="Create your first journal"
            onActionPress={handleAddJournalPress}
            style={styles.emptyState}
          />
        }
        testID="all-journals-list"
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  headerBlock: {
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  headerText: {
    flex: 1,
  },
  subtitle: {
    marginTop: spacing.xs,
  },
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
