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
import { useGetCountryByCodeQuery } from '@/features/countries/api/countriesApi';
import { selectIsFavorite } from '@/features/countries/store/favoritesSlice';
import type { RootStackScreenProps } from '@/navigation/types';
import {
  clearJournalDraft,
  JournalDraft,
  loadJournalDraft,
  saveJournalDraft,
} from '@/storage/journalDraftStorage';
import { JournalEntry } from '@/storage/journalStorage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { colors, layout, radius, spacing } from '@/theme';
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

export const TravelJournalScreen: React.FC<TravelJournalScreenProps> = ({
  route,
  navigation,
}) => {
  const { cca3, editEntryId, recoveredPhotoUri, openComposer } = route.params;
  const dispatch = useAppDispatch();

  const isFavorite = useAppSelector((state) => selectIsFavorite(state, cca3));
  const entries = useAppSelector((state) =>
    selectJournalEntriesForCountry(state, cca3),
  );
  const isSaving = useAppSelector(selectJournalIsSaving);
  const journalError = useAppSelector(selectJournalError);

  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [isComposerOpen, setIsComposerOpen] = useState(
    Boolean(editEntryId || recoveredPhotoUri || openComposer),
  );
  const [recoveredDraft, setRecoveredDraft] = useState<{
    note: string;
    location: string;
    photoUri: string;
  } | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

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
      setRecoveredDraft({
        note: draft?.cca3 === cca3 ? draft.note : '',
        location: draft?.cca3 === cca3 ? draft.location : '',
        photoUri: recoveredPhotoUri,
      });
      clearJournalDraft();
    });
  }, [cca3, recoveredPhotoUri]);

  const handleBeforePickPhoto = useCallback(
    async (
      draft: Pick<JournalDraft, 'note' | 'location' | 'editingEntryId'>,
    ) => {
      await saveJournalDraft({
        cca3,
        note: draft.note,
        location: draft.location,
        editingEntryId: draft.editingEntryId,
      });
    },
    [cca3],
  );

  const {
    data: country,
    isLoading,
    isError,
    refetch,
  } = useGetCountryByCodeQuery(cca3);

  const handleBack = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.replace('MainTabs');
    }
  }, [navigation]);

  const handleSubmitEntry = useCallback(
    async (values: JournalEditorSubmitValues): Promise<boolean> => {
      dispatch(clearJournalError());
      setSuccessMessage(null);

      const isUpdate = Boolean(values.id);
      const result = await dispatch(
        saveJournalEntryAndPersist({
          id: values.id,
          cca3,
          note: values.note,
          location: values.location,
          photoUri: values.photoUri,
        }),
      );

      if (saveJournalEntryAndPersist.fulfilled.match(result)) {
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
    [cca3, dispatch],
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
  }, []);

  const handleDeleteEntry = useCallback(
    (entry: JournalEntry) => {
      Alert.alert(
        'Delete travel memory?',
        'Deleting this memory cannot be undone. Your country will remain in favourites.',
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
                deleteJournalEntryAndPersist({ cca3, entryId: entry.id }),
              );
            },
          },
        ],
      );
    },
    [cca3, dispatch, editingEntry?.id],
  );

  const headerTitle = country
    ? `${country.flagEmoji} ${country.name} Journal`
    : `${cca3} Journal`;

  const headerSubtitle = country
    ? [country.capital, country.subregion || country.region]
        .filter(Boolean)
        .join(' · ')
    : undefined;

  if (!isFavorite) {
    return (
      <ScreenContainer
        padded={false}
        edges={['top', 'bottom', 'left', 'right']}
        testID="travel-journal-screen"
      >
        <AppHeader
          title={headerTitle}
          showBackButton
          onBackPress={handleBack}
          bordered
        />
        <View style={styles.centeredState}>
          <EmptyState
            icon="heart"
            title="Save to favourites first"
            description="Only favourite countries can have personal travel notes and photos. Return to Country Details to save this destination."
            actionLabel="Go Back"
            onActionPress={handleBack}
          />
        </View>
      </ScreenContainer>
    );
  }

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
          <IconButton
            icon="plus"
            variant="filled"
            size="sm"
            onPress={handleOpenNewNote}
            accessibilityLabel="Create new travel note"
            testID="journal-add-new-button"
          />
        }
      />

      <View style={styles.body}>
        {isLoading && !country ? (
          <LoadingIndicator message="Loading country journal..." />
        ) : isError && !country ? (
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
            style={styles.successBanner}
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
            style={styles.errorBanner}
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
            onBeforePickPhoto={handleBeforePickPhoto}
            onSubmit={handleSubmitEntry}
            onCancelEdit={handleCancelEdit}
          />
        ) : null}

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
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: spacing['2xl'],
  },
  centeredState: {
    flex: 1,
    justifyContent: 'center',
  },
  body: {
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing.lg,
    gap: spacing.md,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.successSoft,
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.errorSoft,
    borderWidth: 1,
    borderColor: colors.errorBorder,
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
