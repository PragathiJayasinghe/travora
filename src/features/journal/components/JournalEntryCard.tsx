import React, { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppCard, AppText, CaptionText, IconButton } from '@/components';
import { JournalEntry } from '@/storage/journalStorage';
import { colors, spacing } from '@/theme';
import { formatJournalDate } from '../utils/journalFormatters';

export interface JournalEntryCardProps {
  entry: JournalEntry;
  onEdit: (entry: JournalEntry) => void;
  onDelete: (entry: JournalEntry) => void;
}

export const JournalEntryCard: React.FC<JournalEntryCardProps> = React.memo(
  ({ entry, onEdit, onDelete }) => {
    const [imageError, setImageError] = useState(false);

    const formattedDate = formatJournalDate(entry.createdAt);
    const metadataText = entry.location
      ? `${formattedDate} · ${entry.location}`
      : formattedDate;

    return (
      <AppCard
        padding="none"
        borderRadiusSize="xl"
        shadow="sm"
        style={styles.card}
      >
        <View testID={`journal-entry-card-${entry.id}`}>
          {entry.photoUri ? (
            <View style={styles.photoWrapper}>
              {!imageError ? (
                <Image
                  source={{ uri: entry.photoUri }}
                  style={styles.photo}
                  resizeMode="cover"
                  onError={() => setImageError(true)}
                  accessibilityLabel={
                    entry.location
                      ? `Travel photo from ${entry.location}`
                      : 'Travel memory photo'
                  }
                />
              ) : (
                <View style={styles.photoFallback}>
                  <Feather name="image" size={28} color={colors.textMuted} />
                  <CaptionText color="textSecondary">
                    Photo unavailable
                  </CaptionText>
                </View>
              )}
            </View>
          ) : null}

          <View style={styles.body}>
            <View style={styles.metaRow}>
              <View style={styles.metaLeft}>
                <Feather
                  name="calendar"
                  size={13}
                  color={colors.textSecondary}
                  style={styles.metaIcon}
                />
                <CaptionText
                  color="textSecondary"
                  numberOfLines={1}
                  style={styles.metaText}
                >
                  {metadataText}
                </CaptionText>
              </View>

              <View style={styles.actions}>
                <IconButton
                  icon="edit-2"
                  size="sm"
                  iconColor="primary"
                  onPress={() => onEdit(entry)}
                  accessibilityLabel="Edit travel memory"
                  testID={`journal-edit-${entry.id}`}
                />
                <IconButton
                  icon="trash-2"
                  size="sm"
                  iconColor="error"
                  onPress={() => onDelete(entry)}
                  accessibilityLabel="Delete travel memory"
                  testID={`journal-delete-${entry.id}`}
                />
              </View>
            </View>

            <AppText variant="body" color="textPrimary" style={styles.note}>
              {entry.note}
            </AppText>
          </View>
        </View>
      </AppCard>
    );
  },
);

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  photoWrapper: {
    width: '100%',
    aspectRatio: 16 / 10,
    backgroundColor: colors.surfaceSubtle,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  photoFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  body: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  metaLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  metaIcon: {
    marginRight: spacing.xs + 2,
  },
  metaText: {
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: -spacing.sm,
  },
  note: {
    lineHeight: 24,
  },
});
