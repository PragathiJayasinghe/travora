import React, { useCallback, useState } from 'react';
import { Image, Linking, StyleSheet, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Feather } from '@expo/vector-icons';
import {
  AppText,
  IconButton,
  OutlineButton,
  SecondaryButton,
  TextButton,
} from '@/components';
import { colors, radius, spacing } from '@/theme';

export interface JournalPhotoPickerProps {
  photoUri: string | null;
  disabled?: boolean;
  onBeforePick?: () => Promise<void> | void;
  onChangePhoto: (uri: string | null) => void;
}

interface PermissionNotice {
  source: 'camera' | 'gallery';
  message: string;
}

export const JournalPhotoPicker: React.FC<JournalPhotoPickerProps> = ({
  photoUri,
  disabled = false,
  onBeforePick,
  onChangePhoto,
}) => {
  const [showSourceOptions, setShowSourceOptions] = useState(false);
  const [permissionNotice, setPermissionNotice] =
    useState<PermissionNotice | null>(null);
  const [previewFailed, setPreviewFailed] = useState(false);

  const handlePickFromGallery = useCallback(async () => {
    setPermissionNotice(null);
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      setPermissionNotice({
        source: 'gallery',
        message:
          'Photo library access is needed to attach a travel photo. You can still save a text-only note.',
      });
      return;
    }

    await onBeforePick?.();

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      setPreviewFailed(false);
      onChangePhoto(result.assets[0].uri);
      setShowSourceOptions(false);
    }
  }, [onBeforePick, onChangePhoto]);

  const handleCapturePhoto = useCallback(async () => {
    setPermissionNotice(null);
    const permission = await ImagePicker.requestCameraPermissionsAsync();

    if (!permission.granted) {
      setPermissionNotice({
        source: 'camera',
        message:
          'Camera access is needed to capture a new travel photo. You can still pick from gallery or save a text-only note.',
      });
      return;
    }

    await onBeforePick?.();

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: false,
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      setPreviewFailed(false);
      onChangePhoto(result.assets[0].uri);
      setShowSourceOptions(false);
    }
  }, [onBeforePick, onChangePhoto]);

  const handleRemovePhoto = useCallback(() => {
    onChangePhoto(null);
    setPreviewFailed(false);
  }, [onChangePhoto]);

  return (
    <View style={styles.container}>
      {photoUri ? (
        <View style={styles.previewCard} testID="journal-photo-preview">
          {!previewFailed ? (
            <Image
              source={{ uri: photoUri }}
              style={styles.previewImage}
              resizeMode="cover"
              onError={() => setPreviewFailed(true)}
              accessibilityLabel="Selected travel memory photo"
            />
          ) : (
            <View style={styles.previewFallback}>
              <Feather name="image" size={28} color={colors.textMuted} />
              <AppText variant="bodySmall" color="textSecondary">
                Photo preview unavailable
              </AppText>
            </View>
          )}

          <View style={styles.removeOverlay}>
            <IconButton
              icon="x"
              variant="overlay"
              size="sm"
              onPress={handleRemovePhoto}
              disabled={disabled}
              accessibilityLabel="Remove selected photo"
              testID="journal-remove-photo-button"
            />
          </View>
        </View>
      ) : null}

      <SecondaryButton
        label={photoUri ? 'Change Photo' : 'Add Photo'}
        leadingIcon="image"
        fullWidth
        disabled={disabled}
        onPress={() => setShowSourceOptions((prev) => !prev)}
        testID="journal-add-photo-button"
      />

      {showSourceOptions ? (
        <View style={styles.sourceRow} testID="journal-photo-sources">
          <OutlineButton
            label="Camera"
            leadingIcon="camera"
            size="sm"
            disabled={disabled}
            onPress={handleCapturePhoto}
            testID="journal-camera-button"
            style={styles.sourceButton}
          />
          <OutlineButton
            label="Gallery"
            leadingIcon="folder"
            size="sm"
            disabled={disabled}
            onPress={handlePickFromGallery}
            testID="journal-gallery-button"
            style={styles.sourceButton}
          />
        </View>
      ) : null}

      {permissionNotice ? (
        <View
          accessibilityRole="alert"
          style={styles.permissionBanner}
          testID="journal-permission-notice"
        >
          <View style={styles.permissionHeader}>
            <Feather
              name="alert-circle"
              size={16}
              color={colors.warning}
              style={styles.permissionIcon}
            />
            <AppText
              variant="bodySmall"
              color="textPrimary"
              style={styles.permissionText}
            >
              {permissionNotice.message}
            </AppText>
          </View>
          <View style={styles.permissionActions}>
            <TextButton
              label="Try Again"
              size="sm"
              onPress={
                permissionNotice.source === 'camera'
                  ? handleCapturePhoto
                  : handlePickFromGallery
              }
            />
            <TextButton
              label="Open Settings"
              size="sm"
              onPress={() => Linking.openSettings()}
            />
          </View>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  previewCard: {
    width: '100%',
    aspectRatio: 16 / 10,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: colors.border,
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  previewFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  removeOverlay: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
  },
  sourceRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  sourceButton: {
    flex: 1,
  },
  permissionBanner: {
    backgroundColor: colors.warningSoft,
    borderWidth: 1,
    borderColor: colors.warningBorder,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.xs,
  },
  permissionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  permissionIcon: {
    marginRight: spacing.sm,
    marginTop: 2,
  },
  permissionText: {
    flex: 1,
  },
  permissionActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
});
