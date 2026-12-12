import React, { useState } from 'react';
import { Image, ImageSourcePropType, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppCard, AppText, BodyText, CaptionText, Divider } from '@/components';
import { CURATED_COUNTRY_IMAGES } from '@/features/countries/utils/countryFilters';
import { colors, fontFamilies, radius, spacing } from '@/theme';
import { CountryJournalSummary } from '../selectors/journalSelectors';
import { formatEntryCount, formatJournalDate } from '../utils/journalFormatters';

export interface JournalSummaryCardProps {
  summary: CountryJournalSummary;
  onPress: (summary: CountryJournalSummary) => void;
}

export const JournalSummaryCard: React.FC<JournalSummaryCardProps> = React.memo(
  ({ summary, onPress }) => {
    const {
      cca3,
      country,
      entryCount,
      photoCount,
      latestEntry,
      coverPhotoUri,
      isFavorite,
    } = summary;

    const curatedPhoto = CURATED_COUNTRY_IMAGES[cca3];
    const [memoryPhotoFailed, setMemoryPhotoFailed] = useState(false);
    const [curatedFailed, setCuratedFailed] = useState(false);
    const [flagFailed, setFlagFailed] = useState(false);

    const displayName = country?.name ?? cca3;
    const flagEmoji = country?.flagEmoji ?? '🌍';
    const latestDate = formatJournalDate(latestEntry.createdAt);
    const metaLine = latestEntry.location
      ? `${latestDate} · ${latestEntry.location}`
      : latestDate;

    const resolvedCover: ImageSourcePropType | null =
      coverPhotoUri && !memoryPhotoFailed
        ? { uri: coverPhotoUri }
        : curatedPhoto && !curatedFailed
          ? curatedPhoto
          : country?.flagUrl && !flagFailed
            ? { uri: country.flagUrl }
            : null;

    return (
      <AppCard
        onPress={() => onPress(summary)}
        padding="none"
        borderRadiusSize="xl"
        shadow="sm"
        accessibilityLabel={`${displayName} travel journal, ${formatEntryCount(entryCount)}`}
        style={styles.card}
      >
        <View testID={`journal-summary-card-${cca3}`}>
          <View style={styles.media}>
            {resolvedCover ? (
              <Image
                source={resolvedCover}
                style={styles.image}
                resizeMode="cover"
                onError={() => {
                  if (coverPhotoUri && !memoryPhotoFailed) {
                    setMemoryPhotoFailed(true);
                  } else if (curatedPhoto && !curatedFailed) {
                    setCuratedFailed(true);
                  } else {
                    setFlagFailed(true);
                  }
                }}
              />
            ) : (
              <View style={styles.fallbackMedia}>
                <AppText variant="display">{flagEmoji}</AppText>
              </View>
            )}

            <View style={[StyleSheet.absoluteFill, styles.scrim]} />

            <View style={styles.topBadges}>
              <View style={styles.countryPill}>
                <AppText variant="bodySmall" style={styles.flag}>
                  {flagEmoji}
                </AppText>
                <CaptionText
                  color="textPrimary"
                  numberOfLines={1}
                  style={styles.countryPillText}
                >
                  {displayName}
                </CaptionText>
              </View>

              <View style={styles.countPill}>
                <CaptionText color="textOnPrimary">
                  {formatEntryCount(entryCount)}
                </CaptionText>
              </View>
            </View>
          </View>

          <View style={styles.body}>
            <View style={styles.metaRow}>
              <Feather
                name="calendar"
                size={12}
                color={colors.textSecondary}
                style={styles.metaIcon}
              />
              <CaptionText
                color="textSecondary"
                numberOfLines={1}
                style={styles.metaText}
              >
                {metaLine}
              </CaptionText>

              {photoCount > 0 ? (
                <View style={styles.photoCount}>
                  <Feather
                    name="image"
                    size={12}
                    color={colors.accent}
                    style={styles.photoIcon}
                  />
                  <CaptionText color="accent">{photoCount}</CaptionText>
                </View>
              ) : null}
            </View>

            <BodyText small numberOfLines={2} style={styles.previewNote}>
              {latestEntry.note}
            </BodyText>

            <Divider style={styles.divider} />

            <View style={styles.footerRow}>
              <CaptionText color="textSecondary">
                {isFavorite ? 'Favourite destination' : 'Archived memory'}
              </CaptionText>
              <View style={styles.actionRow}>
                <CaptionText color="primary" style={styles.actionText}>
                  {isFavorite ? 'Open journal' : 'View country'}
                </CaptionText>
                <Feather
                  name="chevron-right"
                  size={15}
                  color={colors.primary}
                />
              </View>
            </View>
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
  media: {
    width: '100%',
    height: 140,
    backgroundColor: colors.surfaceSubtle,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallbackMedia: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  scrim: {
    backgroundColor: colors.overlayLight,
  },
  topBadges: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  countryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.whiteAlpha92,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    maxWidth: '68%',
  },
  flag: {
    marginRight: spacing.xs + 2,
  },
  countryPillText: {
    fontFamily: fontFamilies.semibold,
    flexShrink: 1,
  },
  countPill: {
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  body: {
    padding: spacing.lg,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaIcon: {
    marginRight: spacing.xs + 2,
  },
  metaText: {
    flex: 1,
  },
  photoCount: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: spacing.sm,
  },
  photoIcon: {
    marginRight: 3,
  },
  previewNote: {
    marginTop: spacing.sm,
    color: colors.textPrimary,
  },
  divider: {
    marginVertical: spacing.md,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionText: {
    fontFamily: fontFamilies.semibold,
    marginRight: 2,
  },
});
