import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SectionHeader } from '@/components';
import { spacing } from '@/theme';
import { Country } from '../types/country.types';
import { CURATED_COUNTRY_IMAGES } from '../utils/countryFilters';
import { ExploreCountryCard } from './ExploreCountryCard';

export interface PopularCountriesSectionProps {
  countries: readonly Country[];
  favoriteIds: readonly string[];
  onSelectCountry: (cca3: string) => void;
  onToggleFavorite: (cca3: string) => void;
  onSeeAll: () => void;
}

export const PopularCountriesSection: React.FC<
  PopularCountriesSectionProps
> = ({
  countries,
  favoriteIds,
  onSelectCountry,
  onToggleFavorite,
  onSeeAll,
}) => {
  // Group into pairs so both columns share equal width cleanly without a nested FlatList.
  const rows: Country[][] = [];
  for (let i = 0; i < countries.length; i += 2) {
    rows.push(countries.slice(i, i + 2));
  }

  return (
    <View style={styles.section}>
      <SectionHeader
        title="Popular Countries"
        actionLabel="See all"
        onActionPress={onSeeAll}
      />

      <View style={styles.grid}>
        {rows.map((row) => (
          <View key={row.map((c) => c.cca3).join('-')} style={styles.row}>
            {row.map((country) => (
              <ExploreCountryCard
                key={country.cca3}
                country={country}
                destinationImage={CURATED_COUNTRY_IMAGES[country.cca3]}
                isFavorite={favoriteIds.includes(country.cca3)}
                onToggleFavorite={onToggleFavorite}
                onPress={onSelectCountry}
              />
            ))}
            {row.length === 1 ? <View style={styles.spacer} /> : null}
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginTop: spacing.xl,
  },
  grid: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  spacer: {
    flex: 1,
  },
});
