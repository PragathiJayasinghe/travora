import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import {
  AppCard,
  BodyText,
  OutlineButton,
  PrimaryButton,
  ScreenContainer,
  ScreenTitle,
  TextButton,
} from '@/components';
import { TRAVORA_LOGO } from '@/features/onboarding';
import { spacing } from '@/theme';

export interface AuthEntryPlaceholderProps {
  onReplayOnboarding?: () => void;
}

/**
 * Placeholder route for Travora's Authentication entry screen.
 * Replace with the actual Login / Registration navigation flow once implemented.
 */
export const AuthEntryPlaceholder: React.FC<AuthEntryPlaceholderProps> = ({
  onReplayOnboarding,
}) => {
  return (
    <ScreenContainer
      edges={['top', 'bottom', 'left', 'right']}
      testID="auth-entry-screen"
      contentContainerStyle={styles.container}
    >
      <View style={styles.header}>
        <Image
          source={TRAVORA_LOGO}
          style={styles.logo}
          resizeMode="contain"
          accessibilityLabel="Travora logo"
        />
        <ScreenTitle align="center" style={styles.title}>
          Welcome to Travora
        </ScreenTitle>
        <BodyText align="center" style={styles.subtitle}>
          Sign in or create an account to save favourite countries and keep your
          personal travel journal.
        </BodyText>
      </View>

      <AppCard style={styles.card}>
        <PrimaryButton
          label="Sign In"
          leadingIcon="log-in"
          fullWidth
          onPress={() => {}}
          style={styles.primaryAction}
        />
        <OutlineButton
          label="Create Account"
          leadingIcon="user-plus"
          fullWidth
          onPress={() => {}}
        />
      </AppCard>

      {onReplayOnboarding ? (
        <View style={styles.footer}>
          <TextButton
            label="Replay Onboarding"
            leadingIcon="rotate-ccw"
            size="sm"
            onPress={onReplayOnboarding}
            testID="replay-onboarding-button"
          />
        </View>
      ) : null}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing['2xl'],
  },
  logo: {
    width: 200,
    height: 52,
    marginBottom: spacing.xl,
  },
  title: {
    marginBottom: spacing.sm,
  },
  subtitle: {
    maxWidth: 320,
  },
  card: {
    width: '100%',
  },
  primaryAction: {
    marginBottom: spacing.md,
  },
  footer: {
    alignItems: 'center',
    marginTop: spacing.xl,
  },
});
