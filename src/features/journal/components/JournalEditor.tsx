import React, { useEffect, useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';
import {
  AppCard,
  AppText,
  AppTextInput,
  CaptionText,
  MultilineInput,
  PrimaryButton,
  TextButton,
} from '@/components';
import { JournalDraft } from '@/storage/journalDraftStorage';
import { JournalEntry } from '@/storage/journalStorage';
import { spacing } from '@/theme';
import { formatJournalDate } from '../utils/journalFormatters';
import { JournalPhotoPicker } from './JournalPhotoPicker';

export interface JournalEditorSubmitValues {
  id?: string;
  note: string;
  location?: string;
  photoUri?: string | null;
}

export interface JournalEditorProps {
  editingEntry: JournalEntry | null;
  recoveredDraft?: { note: string; location: string; photoUri: string } | null;
  isSaving: boolean;
  onBeforePickPhoto?: (draft: Pick<JournalDraft, 'note' | 'location' | 'editingEntryId'>) => Promise<void>;
  onSubmit: (values: JournalEditorSubmitValues) => Promise<boolean>;
  onCancelEdit: () => void;
}

const MAX_NOTE_LENGTH = 500;

export const JournalEditor: React.FC<JournalEditorProps> = ({
  editingEntry,
  recoveredDraft,
  isSaving,
  onBeforePickPhoto,
  onSubmit,
  onCancelEdit,
}) => {
  const [note, setNote] = useState('');
  const [location, setLocation] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [noteError, setNoteError] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (editingEntry) {
      setNote(editingEntry.note);
      setLocation(editingEntry.location ?? '');
      setPhotoUri(editingEntry.photoUri ?? null);
      setNoteError(undefined);
    } else if (!recoveredDraft) {
      setNote('');
      setLocation('');
      setPhotoUri(null);
      setNoteError(undefined);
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

  const isEditing = Boolean(editingEntry);
  const isNoteValid = note.trim().length > 0;
  const dateLabel = editingEntry
    ? formatJournalDate(editingEntry.createdAt)
    : formatJournalDate(new Date().toISOString());

  const handleSave = async () => {
    if (isSaving) {
      return;
    }

    if (!isNoteValid) {
      setNoteError('Please write a short travel note before saving.');
      return;
    }

    Keyboard.dismiss();
    const succeeded = await onSubmit({
      id: editingEntry?.id,
      note: note.trim(),
      location: location.trim() || undefined,
      photoUri,
    });

    if (succeeded && !editingEntry) {
      setNote('');
      setLocation('');
      setPhotoUri(null);
      setNoteError(undefined);
    }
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

        {isEditing ? (
          <TextButton
            label="Cancel"
            size="sm"
            onPress={onCancelEdit}
            disabled={isSaving}
            testID="journal-cancel-edit-button"
          />
        ) : null}
      </View>

      <View style={styles.fields}>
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
          disabled={!isNoteValid || isSaving}
          onPress={handleSave}
          testID="journal-save-button"
          style={styles.saveButton}
        />
      </View>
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
  saveButton: {
    marginTop: spacing.xs,
  },
});
