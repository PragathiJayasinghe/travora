import React, { useState } from 'react';
import {
  Image,
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { AppText, CaptionText } from '@/components';
import { AuthUser } from '@/features/auth';
import { selectProfileAvatarUri } from '@/features/profile/store/preferencesSlice';
import { useAppSelector } from '@/store/hooks';
import {
  colors,
  fontFamilies,
  layout,
  radius,
  shadows,
  spacing,
} from '@/theme';
import { getTimeOfDayGreeting } from '../api/countriesApi';

const DEFAULT_PROFILE_AVATAR: ImageSourcePropType = require('../../../../assets/images/profile-avatar.jpg');

export interface ExploreHeaderProps {
  user: AuthUser | null;
  onProfilePress: () => void;
}

function getUserInitials(user: AuthUser | null): string {
  if (!user) {
    return 'TR';
  }
  const first = user.firstName?.trim()[0] ?? '';
  const last = user.lastName?.trim()[0] ?? '';
  const combined = `${first}${last}`.toUpperCase();
  if (combined) {
    return combined;
  }
  return user.username.slice(0, 2).toUpperCase();
}

export const ExploreHeader: React.FC<ExploreHeaderProps> = ({
  user,
  onProfilePress,
}) => {
  const customAvatarUri = useAppSelector(selectProfileAvatarUri);
  const [imageFailed, setImageFailed] = useState(false);

  const greeting = getTimeOfDayGreeting();
  const displayName = user?.firstName?.trim() || user?.username || 'Traveller';
  const initials = getUserInitials(user);
  const avatarSource: ImageSourcePropType =
    customAvatarUri && !imageFailed
      ? { uri: customAvatarUri }
      : DEFAULT_PROFILE_AVATAR;

  return (
    <View style={styles.container}>
      <View style={styles.textBlock}>
        <CaptionText
          color="textSecondary"
          numberOfLines={1}
          testID="explore-greeting"
        >
          {greeting}, {displayName}
        </CaptionText>
        <AppText
          variant="h1"
          color="textPrimary"
          accessibilityRole="header"
          style={styles.heading}
        >
          Explore the world
        </AppText>
      </View>

      <Pressable
        onPress={onProfilePress}
        accessibilityRole="button"
        accessibilityLabel="Open profile"
        testID="explore-profile-button"
        style={({ pressed }) => [
          styles.avatarTouchTarget,
          pressed ? styles.pressed : undefined,
        ]}
      >
        <View style={styles.avatarCircle}>
          {!imageFailed || customAvatarUri ? (
            <Image
              source={avatarSource}
              style={styles.avatarImage}
              onError={() => setImageFailed(true)}
              accessibilityLabel={`${displayName}'s profile avatar`}
            />
          ) : (
            <AppText variant="bodySmall" color="primary" style={styles.initials}>
              {initials}
            </AppText>
          )}
        </View>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  textBlock: {
    flex: 1,
    marginRight: spacing.md,
  },
  heading: {
    marginTop: spacing.xs,
  },
  avatarTouchTarget: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.primarySoft,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    ...shadows.sm,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  initials: {
    fontFamily: fontFamilies.bold,
  },
  pressed: {
    opacity: 0.8,
  },
});
