import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppHeader, EmptyState, ScreenContainer } from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';

/**
 * Placeholder route for Country Details. Receives only the country `cca3`
 * identifier and will be replaced with the full details screen in a later task.
 */
export const CountryDetailsPlaceholderScreen: React.FC<
  RootStackScreenProps<'CountryDetails'>
> = ({ route, navigation }) => {
  const { cca3 } = route.params;

  return (
    <ScreenContainer padded={false} testID="country-details-screen">
      <AppHeader
        title={`Country: ${cca3}`}
        showBackButton
        onBackPress={navigation.goBack}
        bordered
      />
      <View style={styles.body}>
        <EmptyState
          icon="map"
          title={`Country Details (${cca3})`}
          description="Detailed country facts, travel tips and photo gallery will appear here."
          actionLabel="Back to Explore"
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
