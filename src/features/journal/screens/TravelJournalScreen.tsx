import React, { useCallback, useEffect, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import {
  AppHeader,
  AppText,
  EmptyState,
  ErrorState,
  IconButton,
  LoadingIndicator,
  ScreenContainer,
  SectionHeader,
} from '@/components';
import {
  useGetAllCountriesQuery,
  useGetCountryByCodeQuery,
} from '@/features/countries/api/countriesApi';
import type { RootStackScreenProps } from '@/navigation/types';
import {
  clearJournalDraft,
  JournalDraft,
  loadJournalDraft,
  saveJournalDraft,
} from '@/storage/journalDraftStorage';
import { JournalEntry } from '@/storage/journalStorage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { layout, radius, spacing, useAppTheme } from '@/theme';
import {
  JournalEditor,
  JournalEditorSubmitValues,
} from '../components/JournalEditor';
import { JournalEntryCard } from '../components/JournalEntryCard';
import {
  clearJournalError,
  deleteJournalEntryAndPersist,
  saveJournalEntryAndPersist,
  selectJournalEntriesForCountry,
  selectJournalError,
  selectJournalIsSaving,
} from '../store/journalSlice';
import { formatEntryCount } from '../utils/journalFormatters';

type TravelJournalScreenProps = RootStackScreenProps<'TravelJournal'>;

const EMPTY_ENTRIES: readonly JournalEntry[] = [];

export const TravelJournalScreen: React.FC<TravelJournalScreenProps> = ({
  route,
  navigation,
}) => {
  const {
    cca3: initialCca3,
    editEntryId,
    recoveredPhotoUri,
    openComposer,
  } = route.params;
  const dispatch = useAppDispatch();
  const { colors } = useAppTheme();

  const [selectedCca3, setSelectedCca3] = useState<string>(initialCca3 ?? '');
  const isCountrySelectable = !initialCca3;

  const entries = useAppSelector((state) =>
    selectedCca3
      ? selectJournalEntriesForCountry(state, selectedCca3)
      : EMPTY_ENTRIES,
  );
  const isSaving = useAppSelector(selectJournalIsSaving);
  const journalError = useAppSelector(selectJournalError);

  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [isComposerOpen, setIsComposerOpen] = useState(
    Boolean(editEntryId || recoveredPhotoUri || openComposer || !initialCca3),
  );
  const [recoveredDraft, setRecoveredDraft] = useState<{
    note: string;
    location: string;
    photoUri: string;
  } | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const { data: allCountries = [] } = useGetAllCountriesQuery();
  const {
    data: country,
    isLoading,
    isError,
    refetch,
  } = useGetCountryByCodeQuery(selectedCca3, { skip: !selectedCca3 });

  // Pre-populate the editor when navigated from Country Details in edit mode.
  useEffect(() => {
    if (!editEntryId) {
      return;
    }
    const match = entries.find((item) => item.id === editEntryId);
    if (match) {
      setEditingEntry(match);
      setIsComposerOpen(true);
    }
  }, [editEntryId, entries]);

  // Restore draft + photo if Android restarted Expo Go during image picking.
  useEffect(() => {
    if (!recoveredPhotoUri) {
      return;
    }
    setIsComposerOpen(true);
    loadJournalDraft().then((draft) => {
      if (draft?.cca3 && !selectedCca3) {
        setSelectedCca3(draft.cca3);
      }
      setRecoveredDraft({
        note: draft?.note ?? '',
        location: draft?.location ?? '',
        photoUri: recoveredPhotoUri,
      });
      clearJournalDraft();
    });
  }, [recoveredPhotoUri, selectedCca3]);

  const handleBeforePickPhoto = useCallback(
    async (
      draft: Pick<JournalDraft, 'note' | 'location' | 'editingEntryId'>,
    ) => {
      await saveJournalDraft({
        cca3: selectedCca3,
        note: draft.note,
        location: draft.location,
        editingEntryId: draft.editingEntryId,
      });
    },
    [selectedCca3],
  );

  const handleBack = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.replace('MainTabs');
    }
  }, [navigation]);

  const handleSubmitEntry = useCallback(
    async (values: JournalEditorSubmitValues): Promise<boolean> => {
      const targetCca3 = values.cca3 || selectedCca3;
      if (!targetCca3) {
        return false;
      }

      dispatch(clearJournalError());
      setSuccessMessage(null);

      const isUpdate = Boolean(values.id);
      const result = await dispatch(
        saveJournalEntryAndPersist({
          id: values.id,
          cca3: targetCca3,
          note: values.note,
          location: values.location,
          photoUri: values.photoUri,
        }),
      );

      if (saveJournalEntryAndPersist.fulfilled.match(result)) {
        setSelectedCca3(targetCca3);
        setEditingEntry(null);
        setIsComposerOpen(false);
        setRecoveredDraft(null);
        clearJournalDraft();
        setSuccessMessage(
          isUpdate
            ? 'Travel memory updated.'
            : 'Travel memory saved to your journal.',
        );
        return true;
      }
      return false;
    },
    [dispatch, selectedCca3],
  );

  const handleOpenNewNote = useCallback(() => {
    setSuccessMessage(null);
    setEditingEntry(null);
    setIsComposerOpen(true);
  }, []);

  const handleEditEntry = useCallback((entry: JournalEntry) => {
    setSuccessMessage(null);
    setEditingEntry(entry);
    setIsComposerOpen(true);
  }, []);

  const handleCancelEdit = useCallback(() => {
    setEditingEntry(null);
    setIsComposerOpen(false);
    setRecoveredDraft(null);
    if (!selectedCca3 && navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation, selectedCca3]);

  const handleDeleteEntry = useCallback(
    (entry: JournalEntry) => {
      Alert.alert(
        'Delete travel memory?',
        'Deleting this memory cannot be undone.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: () => {
              if (editingEntry?.id === entry.id) {
                setEditingEntry(null);
              }
              setSuccessMessage(null);
              dispatch(
                deleteJournalEntryAndPersist({
                  cca3: entry.cca3,
                  entryId: entry.id,
                }),
              );
            },
          },
        ],
      );
    },
    [dispatch, editingEntry?.id],
  );

  const headerTitle = country
    ? `${country.flagEmoji} ${country.name} Journal`
    : selectedCca3
      ? `${selectedCca3} Journal`
      : 'New Travel Journal';

  const headerSubtitle = country
    ? [country.capital, country.subregion || country.region]
        .filter(Boolean)
        .join(' · ')
    : undefined;

  return (
    <ScreenContainer
      scrollable
      keyboardAvoiding
      padded={false}
      edges={['top', 'bottom', 'left', 'right']}
      contentContainerStyle={styles.scrollContent}
      testID="travel-journal-screen"
    >
      <AppHeader
        title={headerTitle}
        subtitle={headerSubtitle}
        showBackButton
        onBackPress={handleBack}
        bordered
        rightAccessory={
          isComposerOpen || editingEntry ? undefined : (
            <IconButton
              icon="plus"
              variant="filled"
              size="sm"
              onPress={handleOpenNewNote}
              accessibilityLabel="Create new travel note"
              testID="journal-add-new-button"
            />
          )
        }
      />

      <View style={styles.body}>
        {selectedCca3 && isLoading && !country ? (
          <LoadingIndicator message="Loading country journal..." />
        ) : selectedCca3 && isError && !country ? (
          <ErrorState
            title="Unable to load country details"
            message="You can still retry loading the country header."
            onRetry={() => {
              refetch();
            }}
          />
        ) : null}

        {successMessage ? (
          <View
            accessibilityRole="alert"
            style={[
              styles.successBanner,
              {
                backgroundColor: colors.successSoft,
                borderColor: colors.accent,
              },
            ]}
            testID="journal-success-banner"
          >
            <Feather
              name="check-circle"
              size={16}
              color={colors.success}
              style={styles.bannerIcon}
            />
            <AppText
              variant="bodySmall"
              color="textPrimary"
              style={styles.bannerText}
            >
              {successMessage}
            </AppText>
          </View>
        ) : null}

        {journalError ? (
          <View
            accessibilityRole="alert"
            style={[
              styles.errorBanner,
              {
                backgroundColor: colors.errorSoft,
                borderColor: colors.errorBorder,
              },
            ]}
            testID="journal-error-banner"
          >
            <Feather
              name="alert-circle"
              size={16}
              color={colors.error}
              style={styles.bannerIcon}
            />
            <AppText
              variant="bodySmall"
              color="error"
              style={styles.bannerText}
            >
              {journalError}
            </AppText>
          </View>
        ) : null}

        {isComposerOpen || editingEntry ? (
          <JournalEditor
            editingEntry={editingEntry}
            recoveredDraft={recoveredDraft}
            isSaving={isSaving}
            allowCountrySelection={isCountrySelectable}
            countries={allCountries}
            selectedCountryCode={selectedCca3}
            onSelectCountryCode={setSelectedCca3}
            onBeforePickPhoto={handleBeforePickPhoto}
            onSubmit={handleSubmitEntry}
            onCancelEdit={handleCancelEdit}
          />
        ) : null}

        {selectedCca3 ? (
          <View style={styles.memoriesSection}>
            <SectionHeader
              title="Saved Memories"
              subtitle={
                entries.length > 0 ? formatEntryCount(entries.length) : undefined
              }
            />

            {entries.length === 0 ? (
              !isComposerOpen ? (
                <EmptyState
                  icon="book-open"
                  title="No memories yet"
                  description="Start documenting your experiences and create your first travel memory."
                  actionLabel="Create your first memory"
                  onActionPress={handleOpenNewNote}
                />
              ) : null
            ) : (
              <View style={styles.entriesList}>
                {entries.map((entry) => (
                  <JournalEntryCard
                    key={entry.id}
                    entry={entry}
                    onEdit={handleEditEntry}
                    onDelete={handleDeleteEntry}
                  />
                ))}
              </View>
            )}
          </View>
        ) : null}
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
    gap: spacing.md,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  bannerIcon: {
    marginRight: spacing.sm,
  },
  bannerText: {
    flex: 1,
  },
  memoriesSection: {
    marginTop: spacing.md,
  },
  entriesList: {
    gap: spacing.md,
  },
});
