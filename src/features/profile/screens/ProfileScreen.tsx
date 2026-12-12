import React, { useCallback, useMemo, useState } from 'react';
import { Alert, Linking, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import {
  AppCard,
  AppText,
  Divider,
  ScreenContainer,
  SectionHeader,
  TextButton,
} from '@/components';
import { logoutUser, selectCurrentUser } from '@/features/auth';
import { useGetAllCountriesQuery } from '@/features/countries/api/countriesApi';
import { selectFavoriteIds } from '@/features/countries/store/favoritesSlice';
import {
  EXPLORE_REGIONS,
  RegionName,
} from '@/features/countries/types/country.types';
import { selectJournalEntriesByCountry } from '@/features/journal/store/journalSlice';
import type { MainTabScreenProps } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { colors, radius, spacing } from '@/theme';
import { LogoutButton } from '../components/LogoutButton';
import { OptionSheetModal, SheetOption } from '../components/OptionSheetModal';
import { ProfileHeaderCard } from '../components/ProfileHeaderCard';
import { ProfileInformationRow } from '../components/ProfileInformationRow';
import { SettingsRow, SettingsToggle } from '../components/SettingsRow';
import {
  disableOfflineCountryData,
  enableOfflineCountryData,
  selectPreferences,
  setJournalRemindersPreference,
  updateDarkMode,
  updateDistanceUnit,
  updateHomeRegion,
} from '../store/preferencesSlice';
import { DistanceUnit } from '../types/preferences.types';

const DISTANCE_UNIT_OPTIONS: readonly SheetOption<DistanceUnit>[] = [
  {
    value: 'metric',
    label: 'Metric (km)',
    description: 'Kilometres and metres',
  },
  {
    value: 'imperial',
    label: 'Imperial (mi)',
    description: 'Miles and feet',
  },
];

type HomeRegionOption = 'none' | RegionName;

const HOME_REGION_OPTIONS: readonly SheetOption<HomeRegionOption>[] = [
  { value: 'none', label: 'Not set' },
  ...EXPLORE_REGIONS.map((region) => ({ value: region, label: region })),
];

type ProfileScreenProps = MainTabScreenProps<'Profile'>;

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const favoriteIds = useAppSelector(selectFavoriteIds);
  const journalEntriesByCountry = useAppSelector(selectJournalEntriesByCountry);
  const preferences = useAppSelector(selectPreferences);

  const { data: countries = [], refetch: refetchCountries } =
    useGetAllCountriesQuery();

  const [showDistanceSheet, setShowDistanceSheet] = useState(false);
  const [showRegionSheet, setShowRegionSheet] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: 'success' | 'error' | 'permission';
    message: string;
  } | null>(null);

  const totalJournalNotes = useMemo(
    () =>
      Object.values(journalEntriesByCountry).reduce(
        (sum, entries) => sum + entries.length,
        0,
      ),
    [journalEntriesByCountry],
  );

  const handleToggleOfflineData = useCallback(
    async (enable: boolean) => {
      setFeedbackBanner(null);

      if (!enable) {
        Alert.alert(
          'Remove offline country data?',
          'Saved country information will be removed from offline storage. Your favourites and travel journal notes will not be affected.',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Remove',
              style: 'destructive',
              onPress: async () => {
                await dispatch(disableOfflineCountryData());
                setFeedbackBanner({
                  type: 'success',
                  message: 'Offline country information removed.',
                });
              },
            },
          ],
        );
        return;
      }

      let dataToSave = countries;
      if (dataToSave.length === 0) {
        const refreshed = await refetchCountries();
        dataToSave = refreshed.data ?? [];
      }

      const result = await dispatch(enableOfflineCountryData(dataToSave));
      if (enableOfflineCountryData.fulfilled.match(result)) {
        setFeedbackBanner({
          type: 'success',
          message: `Saved information for ${result.payload} countries for offline access (remote images still require a connection).`,
        });
      } else {
        setFeedbackBanner({
          type: 'error',
          message:
            result.payload ??
            'Unable to download country information right now.',
        });
      }
    },
    [countries, dispatch, refetchCountries],
  );

  const handleToggleReminders = useCallback(
    async (enable: boolean) => {
      setFeedbackBanner(null);
      const result = await dispatch(setJournalRemindersPreference(enable));

      if (setJournalRemindersPreference.fulfilled.match(result)) {
        if (enable && !result.payload.granted) {
          setFeedbackBanner({
            type: 'permission',
            message:
              'Notification permission is disabled. Enable notifications in your device settings to receive daily journal reminders.',
          });
        } else if (enable) {
          setFeedbackBanner({
            type: 'success',
            message: 'Daily travel journal reminders enabled.',
          });
        } else {
          setFeedbackBanner({
            type: 'success',
            message: 'Travel journal reminders turned off.',
          });
        }
      }
    },
    [dispatch],
  );

  const handleSelectDistanceUnit = useCallback(
    (unit: DistanceUnit) => {
      dispatch(updateDistanceUnit(unit));
    },
    [dispatch],
  );

  const handleToggleDarkMode = useCallback(
    (enabled: boolean) => {
      dispatch(updateDarkMode(enabled));
    },
    [dispatch],
  );

  const handleSelectHomeRegion = useCallback(
    (option: HomeRegionOption) => {
      dispatch(updateHomeRegion(option === 'none' ? null : option));
    },
    [dispatch],
  );

  const handleOpenEditProfile = useCallback(() => {
    navigation.getParent()?.navigate('EditProfile');
  }, [navigation]);

  const handleOpenAllJournals = useCallback(() => {
    navigation.getParent()?.navigate('AllJournals');
  }, [navigation]);

  const handleLogoutPress = useCallback(() => {
    Alert.alert(
      'Log Out?',
      'Are you sure you want to log out? Your saved favourites, travel journal memories, and preferences will stay safely on this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: () => {
            dispatch(logoutUser());
          },
        },
      ],
    );
  }, [dispatch]);

  const distanceLabel =
    preferences.distanceUnit === 'imperial' ? 'Imperial (mi)' : 'Metric (km)';

  const offlineDescription = preferences.offlineCountriesEnabled
    ? `${preferences.offlineCountriesCount} countries cached for offline info access.`
    : 'Save country information for offline access.';

  return (
    <ScreenContainer
      scrollable
      edges={['top', 'left', 'right']}
      contentContainerStyle={styles.content}
      testID="profile-tab-screen"
    >
      <AppText
        variant="h1"
        color="textPrimary"
        accessibilityRole="header"
        style={styles.heading}
      >
        Profile
      </AppText>

      <ProfileHeaderCard
        user={user}
        avatarUri={preferences.profileAvatarUri}
        savedCount={favoriteIds.length}
        journalCount={totalJournalNotes}
        onPress={handleOpenEditProfile}
      />

      {feedbackBanner ? (
        <View
          accessibilityRole="alert"
          style={[
            styles.banner,
            feedbackBanner.type === 'error'
              ? styles.errorBanner
              : feedbackBanner.type === 'permission'
                ? styles.warningBanner
                : styles.successBanner,
          ]}
          testID="profile-feedback-banner"
        >
          <View style={styles.bannerRow}>
            <Feather
              name={
                feedbackBanner.type === 'error'
                  ? 'alert-circle'
                  : feedbackBanner.type === 'permission'
                    ? 'bell-off'
                    : 'check-circle'
              }
              size={16}
              color={
                feedbackBanner.type === 'error'
                  ? colors.error
                  : feedbackBanner.type === 'permission'
                    ? colors.warning
                    : colors.success
              }
              style={styles.bannerIcon}
            />
            <AppText
              variant="bodySmall"
              color={feedbackBanner.type === 'error' ? 'error' : 'textPrimary'}
              style={styles.bannerText}
            >
              {feedbackBanner.message}
            </AppText>
          </View>
          {feedbackBanner.type === 'permission' ? (
            <TextButton
              label="Open Settings"
              size="sm"
              onPress={() => Linking.openSettings()}
            />
          ) : null}
        </View>
      ) : null}

      {/* Account section */}
      <View style={styles.section}>
        <SectionHeader title="Account" />
        <AppCard padding="lg" borderRadiusSize="xl" shadow="sm">
          <ProfileInformationRow
            label="Email"
            value={user?.email ?? 'Not available'}
            testID="profile-email-row"
          />
          <Divider />
          <ProfileInformationRow
            label="Home region"
            value={preferences.homeRegion ?? 'Not set'}
            onPress={() => setShowRegionSheet(true)}
            testID="profile-home-region-row"
          />
          <Divider />
          <SettingsRow
            icon="book-open"
            title="My Travel Journals"
            description="Browse all your saved travel notes and photos."
            valueLabel={
              totalJournalNotes === 1
                ? '1 note'
                : `${totalJournalNotes} notes`
            }
            onPress={handleOpenAllJournals}
            testID="profile-all-journals-row"
          />
        </AppCard>
      </View>

      {/* Application Settings section */}
      <View style={styles.section}>
        <SectionHeader title="Application Settings" />
        <AppCard padding="lg" borderRadiusSize="xl" shadow="sm">
          <SettingsToggle
            icon="moon"
            title="Dark mode"
            description="Switch between light and dark appearance."
            value={preferences.darkMode}
            onValueChange={handleToggleDarkMode}
            testID="settings-dark-mode-toggle"
          />
          <Divider />
          <SettingsToggle
            icon="download-cloud"
            title="Offline country data"
            description={offlineDescription}
            value={preferences.offlineCountriesEnabled}
            loading={preferences.isUpdatingOffline}
            onValueChange={handleToggleOfflineData}
            testID="settings-offline-toggle"
          />
          <Divider />
          <SettingsToggle
            icon="bell"
            title="Journal reminders"
            description="Receive reminders to record your travel memories."
            value={preferences.journalRemindersEnabled}
            loading={preferences.isUpdatingReminders}
            onValueChange={handleToggleReminders}
            testID="settings-reminders-toggle"
          />
          <Divider />
          <SettingsRow
            icon="globe"
            title="Distance units"
            description="Choose how distances are displayed."
            valueLabel={distanceLabel}
            onPress={() => setShowDistanceSheet(true)}
            testID="settings-distance-row"
          />
        </AppCard>
      </View>

      {/* Logout section */}
      <View style={styles.logoutSection}>
        <LogoutButton onPress={handleLogoutPress} />
      </View>

      <OptionSheetModal
        visible={showDistanceSheet}
        title="Distance Units"
        subtitle="Select your preferred measurement unit."
        options={DISTANCE_UNIT_OPTIONS}
        selectedValue={preferences.distanceUnit}
        onSelect={handleSelectDistanceUnit}
        onClose={() => setShowDistanceSheet(false)}
        testID="distance-unit-modal"
      />

      <OptionSheetModal
        visible={showRegionSheet}
        title="Home Region"
        subtitle="Choose the region you travel from."
        options={HOME_REGION_OPTIONS}
        selectedValue={preferences.homeRegion ?? 'none'}
        onSelect={handleSelectHomeRegion}
        onClose={() => setShowRegionSheet(false)}
        testID="home-region-modal"
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.md,
    paddingBottom: spacing['2xl'],
  },
  heading: {
    marginBottom: spacing.lg,
  },
  section: {
    marginTop: spacing.xl,
  },
  logoutSection: {
    marginTop: spacing.xl,
  },
  banner: {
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
