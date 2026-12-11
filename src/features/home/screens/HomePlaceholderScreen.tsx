import React from 'react';
import { Image, StyleSheet } from 'react-native';
import {
  AppCard,
  AppText,
  BodyText,
  CaptionText,
  OutlineButton,
  ScreenContainer,
} from '@/components';
import { logoutUser, selectAuth } from '@/features/auth';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { colors, radius, spacing } from '@/theme';

/**
 * Temporary Home route confirming a successful sign-in.
 * Replace with the real Home experience in a future task.
 */
export const HomePlaceholderScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(selectAuth);

  return (
    <ScreenContainer
      edges={['top', 'bottom', 'left', 'right']}
      contentContainerStyle={styles.content}
      testID="home-screen"
    >
      <AppCard style={styles.card}>
        {user?.image ? (
          <Image
            source={{ uri: user.image }}
            style={styles.avatar}
            accessibilityLabel={`${user.firstName}'s profile photo`}
          />
        ) : null}
        <AppText variant="h1" align="center">
          Hello, {user?.firstName ?? 'Traveller'}!
        </AppText>
        {user ? (
          <CaptionText align="center" style={styles.meta}>
            @{user.username} · {user.email}
          </CaptionText>
        ) : null}
        <BodyText align="center" style={styles.description}>
          You're signed in. The Travora home experience is coming next.
        </BodyText>
        <OutlineButton
          label="Sign Out"
          leadingIcon="log-out"
          fullWidth
          onPress={() => dispatch(logoutUser())}
          testID="home-sign-out-button"
        />
      </AppCard>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: {
    justifyContent: 'center',
  },
  card: {
    alignItems: 'center',
    padding: spacing.xl,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceSubtle,
    marginBottom: spacing.lg,
  },
  meta: {
    marginTop: spacing.xs,
  },
  description: {
    marginTop: spacing.md,
    marginBottom: spacing.xl,
  },
});
