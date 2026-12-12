import React, { useCallback, useRef, useState } from 'react';
import {
  Image,
  ImageSourcePropType,
  Keyboard,
  Linking,
  StyleSheet,
  TextInputInstance,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Feather } from '@expo/vector-icons';
import {
  AppCard,
  AppHeader,
  AppText,
  AppTextInput,
  CaptionText,
  OutlineButton,
  PasswordInput,
  PrimaryButton,
  ScreenContainer,
  SecondaryButton,
  SectionHeader,
  TextButton,
} from '@/components';
import { selectCurrentUser } from '@/features/auth';
import {
  getAuthErrorMessage,
  updateUserPassword,
} from '@/features/auth/services/authApi';
import type { RootStackScreenProps } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { colors, layout, radius, shadows, spacing } from '@/theme';
import {
  selectProfileAvatarUri,
  updateProfileAvatar,
} from '../store/preferencesSlice';
import {
  ChangePasswordErrors,
  ChangePasswordValues,
  hasChangePasswordErrors,
  validateChangePasswordForm,
} from '../validation/changePasswordValidation';

const DEFAULT_PROFILE_AVATAR: ImageSourcePropType = require('../../../../assets/images/profile-avatar.jpg');

type EditProfileScreenProps = RootStackScreenProps<'EditProfile'>;

export const EditProfileScreen: React.FC<EditProfileScreenProps> = ({
  navigation,
}) => {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const customAvatarUri = useAppSelector(selectProfileAvatarUri);

  const [showPhotoOptions, setShowPhotoOptions] = useState(false);
  const [isUpdatingPhoto, setIsUpdatingPhoto] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [photoFeedback, setPhotoFeedback] = useState<{
    type: 'success' | 'error' | 'permission';
    message: string;
  } | null>(null);

  const [passwordValues, setPasswordValues] = useState<ChangePasswordValues>({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState<ChangePasswordErrors>(
    {},
  );
  const [hasSubmittedPassword, setHasSubmittedPassword] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const newPasswordRef = useRef<TextInputInstance>(null);
  const confirmPasswordRef = useRef<TextInputInstance>(null);

  const fullName = user
    ? `${user.firstName} ${user.lastName}`.trim() || user.username
    : 'Traveller';

  const avatarSource: ImageSourcePropType =
    customAvatarUri && !avatarError
      ? { uri: customAvatarUri }
      : DEFAULT_PROFILE_AVATAR;

  const handleApplyNewAvatar = useCallback(
    async (uri: string) => {
      setIsUpdatingPhoto(true);
      setPhotoFeedback(null);
      try {
        const result = await dispatch(updateProfileAvatar(uri));
        if (updateProfileAvatar.fulfilled.match(result)) {
          setAvatarError(false);
          setShowPhotoOptions(false);
          setPhotoFeedback({
            type: 'success',
            message: 'Profile photo updated.',
          });
        } else {
          setPhotoFeedback({
            type: 'error',
            message:
              result.payload ?? 'Could not save your profile photo.',
          });
        }
      } finally {
        setIsUpdatingPhoto(false);
      }
    },
    [dispatch],
  );

  const handlePickFromGallery = useCallback(async () => {
    setPhotoFeedback(null);
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setPhotoFeedback({
        type: 'permission',
        message:
          'Photo library access is required to choose a profile picture.',
      });
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      await handleApplyNewAvatar(result.assets[0].uri);
    }
  }, [handleApplyNewAvatar]);

  const handleCapturePhoto = useCallback(async () => {
    setPhotoFeedback(null);
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      setPhotoFeedback({
        type: 'permission',
        message: 'Camera access is required to take a new profile picture.',
      });
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: false,
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      await handleApplyNewAvatar(result.assets[0].uri);
    }
  }, [handleApplyNewAvatar]);

  const handleResetAvatar = useCallback(async () => {
    setIsUpdatingPhoto(true);
    setPhotoFeedback(null);
    try {
      await dispatch(updateProfileAvatar(null));
      setAvatarError(false);
      setShowPhotoOptions(false);
      setPhotoFeedback({
        type: 'success',
        message: 'Profile photo reset to default.',
      });
    } finally {
      setIsUpdatingPhoto(false);
    }
  }, [dispatch]);

  const handlePasswordChange = useCallback(
    (field: keyof ChangePasswordValues) => (text: string) => {
      setPasswordValues((prev) => {
        const next = { ...prev, [field]: text };
        if (hasSubmittedPassword) {
          setPasswordErrors(validateChangePasswordForm(next));
        }
        return next;
      });
      if (passwordFeedback) {
        setPasswordFeedback(null);
      }
    },
    [hasSubmittedPassword, passwordFeedback],
  );

  const handleSubmitPassword = useCallback(async () => {
    if (isUpdatingPassword) {
      return;
    }

    setHasSubmittedPassword(true);
    const errors = validateChangePasswordForm(passwordValues);
    setPasswordErrors(errors);

    if (hasChangePasswordErrors(errors)) {
      return;
    }

    if (!user) {
      setPasswordFeedback({
        type: 'error',
        message: 'No signed-in account found.',
      });
      return;
    }

    Keyboard.dismiss();
    setIsUpdatingPassword(true);
    setPasswordFeedback(null);

    try {
      await updateUserPassword(user.id, passwordValues.newPassword);
      setPasswordValues({
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: '',
      });
      setPasswordErrors({});
      setHasSubmittedPassword(false);
      setPasswordFeedback({
        type: 'success',
        message:
          'Password update request succeeded. Note: DummyJSON simulates updates without permanently changing demo login credentials.',
      });
    } catch (error) {
      setPasswordFeedback({
        type: 'error',
        message: getAuthErrorMessage(error),
      });
    } finally {
      setIsUpdatingPassword(false);
    }
  }, [isUpdatingPassword, passwordValues, user]);

  return (
    <ScreenContainer
      scrollable
      keyboardAvoiding
      padded={false}
      edges={['top', 'bottom', 'left', 'right']}
      contentContainerStyle={styles.scrollContent}
      testID="edit-profile-screen"
    >
      <AppHeader
        title="Edit Profile"
        showBackButton
        onBackPress={navigation.goBack}
        bordered
      />

      <View style={styles.body}>
        {/* Profile Photo Card */}
        <AppCard padding="lg" borderRadiusSize="xl" shadow="sm">
          <View style={styles.avatarSection}>
            <View style={styles.avatarRing}>
              <Image
                source={avatarSource}
                style={styles.avatarImage}
                resizeMode="cover"
                onError={() => setAvatarError(true)}
                accessibilityLabel={`${fullName}'s profile photo`}
                testID="edit-profile-avatar-image"
              />
            </View>

            <AppText variant="h3" color="textPrimary" style={styles.name}>
              {fullName}
            </AppText>
            {user?.email ? (
              <CaptionText color="textSecondary">{user.email}</CaptionText>
            ) : null}

            <View style={styles.photoControls}>
              <SecondaryButton
                label="Change Profile Photo"
                leadingIcon="camera"
                size="sm"
                loading={isUpdatingPhoto}
                disabled={isUpdatingPhoto}
                onPress={() => setShowPhotoOptions((prev) => !prev)}
                testID="edit-profile-change-photo-button"
                style={styles.centeredButton}
              />

              {customAvatarUri ? (
                <TextButton
                  label="Reset to Default"
                  size="sm"
                  disabled={isUpdatingPhoto}
                  onPress={handleResetAvatar}
                  testID="edit-profile-reset-photo-button"
                  style={styles.centeredButton}
                />
              ) : null}
            </View>

            {showPhotoOptions ? (
              <View
                style={styles.sourceRow}
                testID="edit-profile-photo-sources"
              >
                <OutlineButton
                  label="Camera"
                  leadingIcon="camera"
                  size="sm"
                  disabled={isUpdatingPhoto}
                  onPress={handleCapturePhoto}
                  testID="edit-profile-camera-button"
                  style={styles.sourceButton}
                />
                <OutlineButton
                  label="Gallery"
                  leadingIcon="image"
                  size="sm"
                  disabled={isUpdatingPhoto}
                  onPress={handlePickFromGallery}
                  testID="edit-profile-gallery-button"
                  style={styles.sourceButton}
                />
              </View>
            ) : null}

            {photoFeedback ? (
              <View
                accessibilityRole="alert"
                style={[
                  styles.banner,
                  photoFeedback.type === 'error'
                    ? styles.errorBanner
                    : photoFeedback.type === 'permission'
                      ? styles.warningBanner
                      : styles.successBanner,
                ]}
                testID="edit-profile-photo-feedback"
              >
                <View style={styles.bannerRow}>
                  <Feather
                    name={
                      photoFeedback.type === 'error'
                        ? 'alert-circle'
                        : photoFeedback.type === 'permission'
                          ? 'alert-triangle'
                          : 'check-circle'
                    }
                    size={16}
                    color={
                      photoFeedback.type === 'error'
                        ? colors.error
                        : photoFeedback.type === 'permission'
                          ? colors.warning
                          : colors.success
                    }
                    style={styles.bannerIcon}
                  />
                  <AppText
                    variant="bodySmall"
                    color={
                      photoFeedback.type === 'error' ? 'error' : 'textPrimary'
                    }
                    style={styles.bannerText}
                  >
                    {photoFeedback.message}
                  </AppText>
                </View>
                {photoFeedback.type === 'permission' ? (
                  <TextButton
                    label="Open Settings"
                    size="sm"
                    onPress={() => Linking.openSettings()}
                  />
                ) : null}
              </View>
            ) : null}
          </View>
        </AppCard>

        {/* Account Identity (Username read-only) */}
        <View style={styles.section}>
          <SectionHeader title="Account Information" />
          <AppCard padding="lg" borderRadiusSize="xl" shadow="sm">
            <AppTextInput
              label="Username"
              leadingIcon="at-sign"
              value={user?.username ?? ''}
              disabled
              editable={false}
              helperText="Username cannot be changed."
              testID="edit-profile-username-input"
            />
          </AppCard>
        </View>

        {/* Change Password */}
        <View style={styles.section}>
          <SectionHeader title="Change Password" />
          <AppCard
            padding="lg"
            borderRadiusSize="xl"
            shadow="sm"
            style={styles.passwordCard}
          >
            {passwordFeedback ? (
              <View
                accessibilityRole="alert"
                style={[
                  styles.banner,
                  passwordFeedback.type === 'error'
                    ? styles.errorBanner
                    : styles.successBanner,
                ]}
                testID="edit-profile-password-feedback"
              >
                <View style={styles.bannerRow}>
                  <Feather
                    name={
                      passwordFeedback.type === 'error'
                        ? 'alert-circle'
                        : 'check-circle'
                    }
                    size={16}
                    color={
                      passwordFeedback.type === 'error'
                        ? colors.error
                        : colors.success
                    }
                    style={styles.bannerIcon}
                  />
                  <AppText
                    variant="bodySmall"
                    color={
                      passwordFeedback.type === 'error'
                        ? 'error'
                        : 'textPrimary'
                    }
                    style={styles.bannerText}
                  >
                    {passwordFeedback.message}
                  </AppText>
                </View>
              </View>
            ) : null}

            <PasswordInput
              label="Current password"
              placeholder="Enter current password"
              value={passwordValues.currentPassword}
              onChangeText={handlePasswordChange('currentPassword')}
              error={passwordErrors.currentPassword}
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => newPasswordRef.current?.focus()}
              editable={!isUpdatingPassword}
              testID="edit-profile-current-password"
            />

            <PasswordInput
              ref={newPasswordRef}
              label="New password"
              placeholder="Create a new password"
              value={passwordValues.newPassword}
              onChangeText={handlePasswordChange('newPassword')}
              error={passwordErrors.newPassword}
              helperText="Must be at least 8 characters."
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => confirmPasswordRef.current?.focus()}
              editable={!isUpdatingPassword}
              testID="edit-profile-new-password"
            />

            <PasswordInput
              ref={confirmPasswordRef}
              label="Confirm new password"
              placeholder="Re-enter new password"
              value={passwordValues.confirmNewPassword}
              onChangeText={handlePasswordChange('confirmNewPassword')}
              error={passwordErrors.confirmNewPassword}
              returnKeyType="go"
              onSubmitEditing={handleSubmitPassword}
              editable={!isUpdatingPassword}
              testID="edit-profile-confirm-password"
            />

            <PrimaryButton
              label="Update Password"
              leadingIcon="lock"
              size="lg"
              fullWidth
              loading={isUpdatingPassword}
              disabled={isUpdatingPassword}
              onPress={handleSubmitPassword}
              testID="edit-profile-update-password-button"
              style={styles.submitButton}
            />
          </AppCard>
        </View>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: spacing['2xl'],
  },
  body: {
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing.lg,
  },
  avatarSection: {
    alignItems: 'center',
  },
  avatarRing: {
    width: 96,
    height: 96,
    borderRadius: radius.full,
    backgroundColor: colors.primarySoft,
    borderWidth: 2,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadows.sm,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  name: {
    marginTop: spacing.md,
  },
  photoControls: {
    alignItems: 'center',
    marginTop: spacing.md,
    gap: spacing.xs,
  },
  centeredButton: {
    alignSelf: 'center',
  },
  sourceRow: {
    flexDirection: 'row',
    width: '100%',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  sourceButton: {
    flex: 1,
  },
  section: {
    marginTop: spacing.xl,
  },
  passwordCard: {
    gap: spacing.md,
  },
  submitButton: {
    marginTop: spacing.xs,
  },
  banner: {
    width: '100%',
    marginTop: spacing.md,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.xs,
  },
  successBanner: {
    backgroundColor: colors.successSoft,
    borderColor: colors.accent,
  },
  warningBanner: {
    backgroundColor: colors.warningSoft,
    borderColor: colors.warningBorder,
  },
  errorBanner: {
    backgroundColor: colors.errorSoft,
    borderColor: colors.errorBorder,
  },
  bannerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  bannerIcon: {
    marginRight: spacing.sm,
    marginTop: 2,
  },
  bannerText: {
    flex: 1,
  },
});
