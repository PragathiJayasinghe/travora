import React from 'react';
import { Image, StyleSheet } from 'react-native';
import {
  AppCard,
  AppHeader,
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
 * Placeholder Profile tab displaying the signed-in user and Sign Out action.
 */
export const ProfilePlaceholderScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(selectAuth);

  return (
    <ScreenContainer
      padded={false}
      edges={['top', 'left', 'right']}
      testID="profile-tab-screen"
    >
      <AppHeader title="Profile" bordered />
      <ScreenContainer
        edges={[]}
        contentContainerStyle={styles.content}
      >
        <AppCard style={styles.card}>
          {user?.image ? (
            <Image
              source={{ uri: user.image }}
              style={styles.avatar}
              accessibilityLabel={`${user.firstName}'s profile photo`}
            />
          ) : null}
          <AppText variant="h2" align="center">
            {user ? `${user.firstName} ${user.lastName}`.trim() : 'Traveller'}
          </AppText>
          {user ? (
            <CaptionText align="center" style={styles.meta}>
              @{user.username} · {user.email}
            </CaptionText>
          ) : null}
          <BodyText small align="center" style={styles.description}>
            Manage your Travora profile and preferences here in a future update.
          </BodyText>
          <OutlineButton
            label="Sign Out"
            leadingIcon="log-out"
            fullWidth
            onPress={() => dispatch(logoutUser())}
            testID="profile-sign-out-button"
          />
        </AppCard>
      </ScreenContainer>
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
