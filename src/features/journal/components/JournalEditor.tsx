import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Keyboard,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import {
  AppCard,
  AppText,
  AppTextInput,
  CaptionText,
  Divider,
  MultilineInput,
  PrimaryButton,
  SearchInput,
  TextButton,
} from '@/components';
import { Country } from '@/features/countries/types/country.types';
import { JournalDraft } from '@/storage/journalDraftStorage';
import { JournalEntry } from '@/storage/journalStorage';
import {
  fontFamilies,
  layout,
  radius,
  shadows,
  spacing,
  useAppTheme,
} from '@/theme';
import { formatJournalDate } from '../utils/journalFormatters';
import { JournalPhotoPicker } from './JournalPhotoPicker';

export interface JournalEditorSubmitValues {
  id?: string;
  cca3?: string;
  note: string;
  location?: string;
  photoUri?: string | null;
}

export interface JournalEditorProps {
  editingEntry: JournalEntry | null;
  recoveredDraft?: { note: string; location: string; photoUri: string } | null;
  isSaving: boolean;
  /** When true, displays a searchable Country selector inside the form. */
  allowCountrySelection?: boolean;
  countries?: readonly Country[];
  selectedCountryCode?: string;
  onSelectCountryCode?: (cca3: string) => void;
  onBeforePickPhoto?: (
    draft: Pick<JournalDraft, 'note' | 'location' | 'editingEntryId'>,
  ) => Promise<void>;
  onSubmit: (values: JournalEditorSubmitValues) => Promise<boolean>;
  onCancelEdit: () => void;
}

const MAX_NOTE_LENGTH = 500;

export const JournalEditor: React.FC<JournalEditorProps> = ({
  editingEntry,
  recoveredDraft,
  isSaving,
  allowCountrySelection = false,
  countries = [],
  selectedCountryCode = '',
  onSelectCountryCode,
  onBeforePickPhoto,
  onSubmit,
  onCancelEdit,
}) => {
  const { colors } = useAppTheme();
  const [note, setNote] = useState('');
  const [location, setLocation] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [noteError, setNoteError] = useState<string | undefined>(undefined);
  const [countryError, setCountryError] = useState<string | undefined>(
    undefined,
  );
  const [pickerVisible, setPickerVisible] = useState(false);
  const [countryQuery, setCountryQuery] = useState('');

  useEffect(() => {
    if (editingEntry) {
      setNote(editingEntry.note);
      setLocation(editingEntry.location ?? '');
      setPhotoUri(editingEntry.photoUri ?? null);
      setNoteError(undefined);
      setCountryError(undefined);
    } else if (!recoveredDraft) {
      setNote('');
      setLocation('');
      setPhotoUri(null);
      setNoteError(undefined);
      setCountryError(undefined);
    }
  }, [editingEntry, recoveredDraft]);

  useEffect(() => {
    if (recoveredDraft) {
      if (recoveredDraft.note) {
        setNote(recoveredDraft.note);
      }
      if (recoveredDraft.location) {
        setLocation(recoveredDraft.location);
      }
      setPhotoUri(recoveredDraft.photoUri);
      setNoteError(undefined);
    }
  }, [recoveredDraft]);

  const selectedCountry = useMemo(
    () => countries.find((c) => c.cca3 === selectedCountryCode) ?? null,
    [countries, selectedCountryCode],
  );

  const filteredCountries = useMemo(() => {
    const q = countryQuery.trim().toLowerCase();
    if (!q) {
      return countries;
    }
    return countries.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.capital?.toLowerCase().includes(q) ?? false) ||
        c.region.toLowerCase().includes(q),
    );
  }, [countries, countryQuery]);

  const isEditing = Boolean(editingEntry);
  const showCountryField = allowCountrySelection && !isEditing;
  const isNoteValid = note.trim().length > 0;
  const isCountryValid = !showCountryField || selectedCountryCode.length > 0;
  const dateLabel = editingEntry
    ? formatJournalDate(editingEntry.createdAt)
    : formatJournalDate(new Date().toISOString());

  const handleSave = async () => {
    if (isSaving) {
      return;
    }

    let hasError = false;
    if (showCountryField && !selectedCountryCode) {
      setCountryError('Please choose a country for this travel memory.');
      hasError = true;
    }
    if (!isNoteValid) {
      setNoteError('Please write a short travel note before saving.');
      hasError = true;
    }
    if (hasError) {
      return;
    }

    Keyboard.dismiss();
    const succeeded = await onSubmit({
      id: editingEntry?.id,
      cca3: selectedCountryCode || undefined,
      note: note.trim(),
      location: location.trim() || undefined,
      photoUri,
    });

    if (succeeded && !editingEntry) {
      setNote('');
      setLocation('');
      setPhotoUri(null);
      setNoteError(undefined);
      setCountryError(undefined);
    }
  };

  const handlePickCountry = (cca3: string) => {
    onSelectCountryCode?.(cca3);
    setCountryError(undefined);
    setCountryQuery('');
    setPickerVisible(false);
  };

  return (
    <AppCard padding="lg" borderRadiusSize="xl" shadow="sm" style={styles.card}>
      <View style={styles.headerRow}>
        <View>
          <AppText variant="h3" color="textPrimary">
            {isEditing ? 'Edit Memory' : 'New Travel Note'}
          </AppText>
          <CaptionText color="textSecondary" style={styles.date}>
            {dateLabel}
          </CaptionText>
        </View>

        <TextButton
          label="Cancel"
          size="sm"
          onPress={onCancelEdit}
          disabled={isSaving}
          testID="journal-cancel-edit-button"
        />
      </View>

      <View style={styles.fields}>
        {showCountryField ? (
          <View>
            <AppText
              variant="bodySmall"
              color="textPrimary"
              style={styles.fieldLabel}
            >
              Country
            </AppText>
            <Pressable
              onPress={() => setPickerVisible(true)}
              disabled={isSaving}
              accessibilityRole="button"
              accessibilityLabel={
                selectedCountry
                  ? `Selected country: ${selectedCountry.name}`
                  : 'Choose a country'
              }
              testID="journal-country-selector"
              style={[
                styles.countrySelector,
                {
                  backgroundColor: colors.surface,
                  borderColor: countryError ? colors.error : colors.border,
                },
              ]}
            >
              <Feather
                name="globe"
                size={18}
                color={
                  selectedCountry ? colors.primary : colors.textSecondary
                }
                style={styles.selectorIcon}
              />
              <AppText
                variant="body"
                color={selectedCountry ? 'textPrimary' : 'textMuted'}
                numberOfLines={1}
                style={styles.selectorText}
              >
                {selectedCountry
                  ? `${selectedCountry.flagEmoji} ${selectedCountry.name}`
                  : 'Select a country...'}
              </AppText>
              <Feather
                name="chevron-down"
                size={18}
                color={colors.textSecondary}
              />
            </Pressable>
            {countryError ? (
              <CaptionText color="error" style={styles.fieldError}>
                {countryError}
              </CaptionText>
            ) : null}
          </View>
        ) : null}

        <MultilineInput
          label="Your note"
          placeholder="Write about a place you visited, a meal you loved, or tips for next time..."
          value={note}
          onChangeText={(text) => {
            setNote(text);
            if (noteError && text.trim().length > 0) {
              setNoteError(undefined);
            }
          }}
          error={noteError}
          maxLength={MAX_NOTE_LENGTH}
          showCharCount
          editable={!isSaving}
          testID="journal-note-input"
        />

        <AppTextInput
          label="Location (optional)"
          placeholder="e.g. Arashiyama, Kyoto"
          leadingIcon="map-pin"
          value={location}
          onChangeText={setLocation}
          editable={!isSaving}
          testID="journal-location-input"
        />

        <JournalPhotoPicker
          photoUri={photoUri}
          disabled={isSaving}
          onBeforePick={() =>
            onBeforePickPhoto?.({
              note,
              location,
              editingEntryId: editingEntry?.id,
            })
          }
          onChangePhoto={setPhotoUri}
        />

        <PrimaryButton
          label={isEditing ? 'Update Memory' : 'Save Changes'}
          leadingIcon={isEditing ? 'check' : 'bookmark'}
          size="lg"
          fullWidth
          loading={isSaving}
          disabled={!isNoteValid || !isCountryValid || isSaving}
          onPress={handleSave}
          testID="journal-save-button"
          style={styles.saveButton}
        />
      </View>

      <Modal
        visible={pickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPickerVisible(false)}
      >
        <View
          style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}
          testID="journal-country-picker-modal"
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setPickerVisible(false)}
            accessibilityRole="button"
            accessibilityLabel="Close country picker"
          />

          <View
            style={[styles.modalSheet, { backgroundColor: colors.surface }]}
          >
            <View style={styles.modalHeader}>
              <AppText variant="h3" color="textPrimary">
                Select a Country
              </AppText>
              <TextButton
                label="Close"
                size="sm"
                onPress={() => setPickerVisible(false)}
              />
            </View>

            <SearchInput
              value={countryQuery}
              onChangeText={setCountryQuery}
              placeholder="Search countries..."
              containerStyle={styles.modalSearch}
              testID="journal-country-search-input"
            />

            <FlatList
              data={filteredCountries}
              keyExtractor={(item) => item.cca3}
              keyboardShouldPersistTaps="handled"
              ItemSeparatorComponent={Divider}
              style={styles.modalList}
              renderItem={({ item }) => {
                const isSelected = item.cca3 === selectedCountryCode;
                return (
                  <Pressable
                    onPress={() => handlePickCountry(item.cca3)}
                    accessibilityRole="button"
                    accessibilityLabel={`Select ${item.name}`}
                    testID={`journal-country-option-${item.cca3}`}
                    style={({ pressed }) => [
                      styles.countryOptionRow,
                      pressed ? styles.pressed : undefined,
                    ]}
                  >
                    <AppText variant="h3" style={styles.optionFlag}>
                      {item.flagEmoji}
                    </AppText>
                    <View style={styles.optionText}>
                      <AppText
                        variant="body"
                        color={isSelected ? 'primary' : 'textPrimary'}
                        numberOfLines={1}
                      >
                        {item.name}
                      </AppText>
                      <CaptionText color="textSecondary" numberOfLines={1}>
                        {[item.capital, item.region].filter(Boolean).join(' · ')}
                      </CaptionText>
                    </View>
                    {isSelected ? (
                      <Feather name="check" size={18} color={colors.primary} />
                    ) : null}
                  </Pressable>
                );
              }}
              ListEmptyComponent={
                <CaptionText
                  color="textSecondary"
                  align="center"
                  style={styles.emptySearchText}
                >
                  No matching countries found.
                </CaptionText>
              }
            />
          </View>
        </View>
      </Modal>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  date: {
    marginTop: 2,
  },
  fields: {
    gap: spacing.md,
  },
  fieldLabel: {
    fontFamily: fontFamilies.medium,
    marginBottom: spacing.xs + 2,
  },
  countrySelector: {
    minHeight: layout.inputHeight,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.25,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  selectorIcon: {
    marginRight: spacing.sm,
  },
  selectorText: {
    flex: 1,
    marginRight: spacing.sm,
  },
  fieldError: {
    marginTop: spacing.xs,
  },
  saveButton: {
    marginTop: spacing.xs,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: spacing.lg,
  },
  modalSheet: {
    borderRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    maxHeight: '75%',
    ...shadows.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  modalSearch: {
    marginBottom: spacing.sm,
  },
  modalList: {
    maxHeight: 360,
  },
  countryOptionRow: {
    minHeight: layout.minTouchTarget + 4,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  optionFlag: {
    marginRight: spacing.md,
  },
  optionText: {
    flex: 1,
    marginRight: spacing.sm,
  },
  emptySearchText: {
    paddingVertical: spacing.xl,
  },
  pressed: {
    opacity: 0.7,
  },
});
