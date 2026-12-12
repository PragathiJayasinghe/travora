import React, { useState } from 'react';
import { Image, ImageSourcePropType, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppCard, AppText, CaptionText } from '@/components';
import { AuthUser } from '@/features/auth';
import { radius, spacing, useAppTheme } from '@/theme';

const DEFAULT_PROFILE_AVATAR: ImageSourcePropType = require('../../../../assets/images/profile-avatar.jpg');

export interface ProfileHeaderCardProps {
  user: AuthUser | null;
  avatarUri?: string | null;
  savedCount: number;
  journalCount: number;
  onPress?: () => void;
}

function getInitials(user: AuthUser | null): string {
  if (!user) {
    return 'TR';
  }
  const first = user.firstName?.trim()[0] ?? '';
  const last = user.lastName?.trim()[0] ?? '';
  const combined = `${first}${last}`.toUpperCase();
  return combined || user.username.slice(0, 2).toUpperCase();
}

export const ProfileHeaderCard: React.FC<ProfileHeaderCardProps> = ({
  user,
  avatarUri,
  savedCount,
  journalCount,
  onPress,
}) => {
  const { colors } = useAppTheme();
  const [imageError, setImageError] = useState(false);

  const fullName = user
    ? `${user.firstName} ${user.lastName}`.trim() || user.username
    : 'Traveller';
  const usernameLabel = user?.username ? `@${user.username}` : '';
  const initials = getInitials(user);
  const resolvedAvatar: ImageSourcePropType =
    avatarUri && !imageError ? { uri: avatarUri } : DEFAULT_PROFILE_AVATAR;

  const savedText = `${savedCount} saved`;
  const journalText =
    journalCount === 1 ? '1 journal note' : `${journalCount} journal notes`;

  return (
    <AppCard
      onPress={onPress}
      padding="lg"
      borderRadiusSize="xl"
      shadow="sm"
      accessibilityLabel={`Profile for ${fullName}, ${savedText}, ${journalText}`}
      style={styles.card}
    >
      <View style={styles.row} testID="profile-header-card">
        <View
          style={[
            styles.avatar,
            {
              backgroundColor: colors.primarySoft,
              borderColor: colors.border,
            },
          ]}
        >
          {!imageError || avatarUri ? (
            <Image
              source={resolvedAvatar}
              style={styles.avatarImage}
              resizeMode="cover"
              onError={() => setImageError(true)}
              accessibilityLabel={`${fullName}'s profile photo`}
            />
          ) : (
            <AppText variant="h2" color="primary">
              {initials}
            </AppText>
          )}
        </View>

        <View style={styles.info}>
          <AppText variant="h3" color="textPrimary" numberOfLines={1}>
            {fullName}
          </AppText>
          {usernameLabel ? (
            <CaptionText color="textSecondary" numberOfLines={1} style={styles.username}>
              {usernameLabel}
            </CaptionText>
          ) : null}

          <View
            style={[styles.statsPill, { backgroundColor: colors.primarySoft }]}
          >
            <CaptionText color="primary" testID="profile-stats-summary">
              {savedText} · {journalText}
            </CaptionText>
          </View>
        </View>

        {onPress ? (
          <Feather
            name="chevron-right"
            size={20}
            color={colors.textSecondary}
          />
        ) : null}
      </View>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: radius.full,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginRight: spacing.md,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  info: {
    flex: 1,
    marginRight: spacing.sm,
  },
  username: {
    marginTop: 2,
  },
  statsPill: {
    alignSelf: 'flex-start',
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    marginTop: spacing.sm,
  },
});
