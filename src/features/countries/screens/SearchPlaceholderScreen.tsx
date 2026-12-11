import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppHeader, EmptyState, ScreenContainer } from '@/components';
import type { MainTabScreenProps } from '@/navigation/types';

/**
 * Placeholder Search tab verifying query and region filter params from Explore.
 */
export const SearchPlaceholderScreen: React.FC<
  MainTabScreenProps<'Search'>
> = ({ route }) => {
  const region = route.params?.region;
  const query = route.params?.query;

  const description = region
    ? `Filtering destinations in ${region}. Full search & filtering will be implemented next.`
    : query
      ? `Searching for "${query}". Full search & filtering will be implemented next.`
      : 'Search countries, capitals and regions here once the Search screen is implemented.';

  return (
    <ScreenContainer padded={false} testID="search-tab-screen">
      <AppHeader
        title={region ? `${region} Countries` : 'Search'}
        bordered
      />
      <View style={styles.body}>
        <EmptyState
          icon="search"
          title={region ? `Region: ${region}` : 'Search Destinations'}
          description={description}
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: {
    flex: 1,
    justifyContent: 'center',
  },
});
