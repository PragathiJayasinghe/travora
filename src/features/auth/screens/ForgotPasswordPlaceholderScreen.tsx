import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppHeader, EmptyState, ScreenContainer } from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';

/**
 * Placeholder route for password recovery. DummyJSON does not provide a
 * password-reset endpoint, so no recovery backend is implemented yet.
 */
export const ForgotPasswordPlaceholderScreen: React.FC<
  RootStackScreenProps<'ForgotPassword'>
> = ({ navigation }) => (
  <ScreenContainer padded={false} testID="forgot-password-placeholder-screen">
    <AppHeader
      title="Reset Password"
      showBackButton
      onBackPress={navigation.goBack}
    />
    <View style={styles.body}>
      <EmptyState
        icon="key"
        title="Password recovery is coming soon"
        description="You'll be able to reset your Travora password here in a future update."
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
