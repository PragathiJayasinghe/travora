import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppHeader, EmptyState, ScreenContainer } from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';

/**
 * Placeholder route for Personal Travel Journal (Notes & Photos).
 * Receives only the country `cca3` identifier.
 */
export const TravelJournalPlaceholderScreen: React.FC<
  RootStackScreenProps<'TravelJournal'>
> = ({ route, navigation }) => {
  const { cca3 } = route.params;

  return (
    <ScreenContainer padded={false} testID="travel-journal-screen">
      <AppHeader
        title="Travel Journal"
        subtitle={cca3}
        showBackButton
        onBackPress={navigation.goBack}
        bordered
      />
      <View style={styles.body}>
        <EmptyState
          icon="book-open"
          title={`Travel Journal (${cca3})`}
          description="Attach personal travel notes and favourite memories here in the next milestone."
          actionLabel="Back to Country"
          onActionPress={navigation.goBack}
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
