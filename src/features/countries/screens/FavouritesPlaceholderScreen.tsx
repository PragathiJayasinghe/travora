import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppHeader, EmptyState, ScreenContainer } from '@/components';
import { selectFavoriteIds } from '@/features/countries/store/favoritesSlice';
import { useAppSelector } from '@/store/hooks';

/**
 * Placeholder Favourites tab reflecting live favourite country IDs from Redux.
 */
export const FavouritesPlaceholderScreen: React.FC = () => {
  const favoriteIds = useAppSelector(selectFavoriteIds);
  const count = favoriteIds.length;

  return (
    <ScreenContainer padded={false} testID="favourites-tab-screen">
      <AppHeader title="Favourites" bordered />
      <View style={styles.body}>
        <EmptyState
          icon="heart"
          title={
            count > 0
              ? `${count} saved ${count === 1 ? 'country' : 'countries'}`
              : 'No favourites yet'
          }
          description={
            count > 0
              ? `Saved codes: ${favoriteIds.join(', ')}. The full Favourites screen is coming next.`
              : 'Tap the heart on any country in Explore to save it to your bucket list.'
          }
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
