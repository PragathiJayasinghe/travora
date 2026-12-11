import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppHeader, EmptyState, ScreenContainer } from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';

/**
 * Placeholder route for registration. The registration screen will be
 * implemented in a separate task.
 */
export const RegisterPlaceholderScreen: React.FC<
  RootStackScreenProps<'Register'>
> = ({ navigation }) => (
  <ScreenContainer padded={false} testID="register-placeholder-screen">
    <AppHeader
      title="Create Account"
      showBackButton
      onBackPress={navigation.goBack}
    />
    <View style={styles.body}>
      <EmptyState
        icon="user-plus"
        title="Registration is coming soon"
        description="Creating a Travora account will be available here shortly."
        actionLabel="Back to Sign In"
        onActionPress={navigation.goBack}
      />
    </View>
  </ScreenContainer>
);

const styles = StyleSheet.create({
  body: {
    flex: 1,
    justifyContent: 'center',
  },
});
