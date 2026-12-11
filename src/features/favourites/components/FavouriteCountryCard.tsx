import React, { useState } from 'react';
import {
  Image,
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppCard, AppText, CaptionText, Divider, IconButton } from '@/components';
import { CURATED_COUNTRY_IMAGES } from '@/features/countries/utils/countryFilters';
import { colors, layout, radius, spacing } from '@/theme';
import {
  FavouriteCountryItem,
  formatJournalCountLabel,
} from '../selectors/favouritesSelectors';

export interface FavouriteCountryCardProps {
  item: FavouriteCountryItem;
  onPressCountry: (cca3: string) => void;
  onPressJournal: (cca3: string) => void;
  onRemoveFavorite: (cca3: string, name: string) => void;
}

/**
 * Spacious travel-style card for saved countries on the Favourites screen.
 * Uses separate non-nested pressable zones (country body, floating heart,
 * and bottom journal bar) so every tap target works reliably on Android & iOS.
 */
export const FavouriteCountryCard: React.FC<FavouriteCountryCardProps> =
  React.memo(({ item, onPressCountry, onPressJournal, onRemoveFavorite }) => {
    const { cca3, country, journalCount } = item;
    const curatedImage = CURATED_COUNTRY_IMAGES[cca3];

    const [photoFailed, setPhotoFailed] = useState(false);
    const [flagFailed, setFlagFailed] = useState(false);

    const displayName = country?.name ?? cca3;
    const flagEmoji = country?.flagEmoji ?? '🌍';
    const regionLabel = country?.region ?? '';
    const locationParts = [country?.capital, country?.subregion].filter(Boolean);
    const locationText =
      locationParts.join(' · ') || regionLabel || 'Details unavailable';

    const resolvedImage: ImageSourcePropType | null =
      curatedImage && !photoFailed
        ? curatedImage
        : country?.flagUrl && !flagFailed
          ? { uri: country.flagUrl }
          : null;

    const journalLabel = formatJournalCountLabel(journalCount);
    const journalActionLabel = journalCount > 0 ? 'Travel notes' : 'Add note';

    return (
      <AppCard
        padding="none"
        borderRadiusSize="xl"
        shadow="md"
        style={styles.card}
      >
        <View testID={`favourite-country-card-${cca3}`}>
          {/* Top media + country info pressable area -> opens Country Details */}
          <View style={styles.mediaWrapper}>
            <Pressable
              onPress={() => onPressCountry(cca3)}
              accessibilityRole="button"
              accessibilityLabel={`View details for ${displayName}`}
              testID={`favourite-open-details-${cca3}`}
              style={({ pressed }) => [
                styles.mediaPressable,
                pressed ? styles.pressedMedia : undefined,
              ]}
            >
              {resolvedImage ? (
                <Image
                  source={resolvedImage}
                  style={styles.image}
                  resizeMode="cover"
                  onError={() => {
                    if (curatedImage && !photoFailed) {
                      setPhotoFailed(true);
                    } else {
                      setFlagFailed(true);
                    }
                  }}
                  accessibilityLabel={
                    country?.flagAlt ?? `Flag of ${displayName}`
                  }
                />
              ) : (
                <View style={styles.fallbackMedia}>
                  <AppText variant="display" style={styles.fallbackEmoji}>
                    {flagEmoji}
                  </AppText>
                </View>
              )}

              {regionLabel ? (
                <View style={styles.regionPill}>
                  <CaptionText color="textPrimary">{regionLabel}</CaptionText>
                </View>
              ) : null}
            </Pressable>

            {/* Floating favourite button sits as a sibling (not nested) for clean taps */}
            <View style={styles.favoriteOverlay}>
              <IconButton
                icon="heart"
                variant="overlay"
                size="sm"
                iconColor="primary"
                onPress={() => onRemoveFavorite(cca3, displayName)}
                accessibilityLabel={`Remove ${displayName} from favourites`}
                testID={`favourite-remove-${cca3}`}
              />
            </View>
          </View>

          <Pressable
            onPress={() => onPressCountry(cca3)}
            accessibilityRole="button"
            accessibilityLabel={`${displayName}, ${locationText}`}
            style={({ pressed }) => [
              styles.infoSection,
              pressed ? styles.pressedRow : undefined,
            ]}
          >
            <View style={styles.titleRow}>
              <AppText variant="h2" style={styles.flagEmoji}>
                {flagEmoji}
              </AppText>
              <AppText
                variant="h2"
                color="textPrimary"
                numberOfLines={1}
                style={styles.name}
              >
                {displayName}
              </AppText>
              <Feather
                name="chevron-right"
                size={20}
                color={colors.textMuted}
              />
            </View>

            <View style={styles.locationRow}>
              <Feather
                name="map-pin"
                size={13}
                color={colors.textSecondary}
                style={styles.pinIcon}
              />
              <CaptionText
                color="textSecondary"
                numberOfLines={1}
                style={styles.locationText}
              >
                {locationText}
              </CaptionText>
            </View>
          </Pressable>

          <Divider />

          {/* Dedicated full-width Travel Journal bar -> opens TravelJournal */}
          <Pressable
            onPress={() => onPressJournal(cca3)}
            accessibilityRole="button"
            accessibilityLabel={`${journalActionLabel} for ${displayName}`}
            testID={`favourite-journal-action-${cca3}`}
            style={({ pressed }) => [
              styles.journalBar,
              pressed ? styles.pressedRow : undefined,
            ]}
          >
            <View style={styles.journalLeft}>
              <View style={styles.journalIconBadge}>
                <Feather
                  name="book-open"
                  size={15}
                  color={colors.primary}
                />
              </View>
              <CaptionText
                color="textSecondary"
                numberOfLines={1}
                testID={`favourite-journal-count-${cca3}`}
              >
                {journalLabel}
              </CaptionText>
            </View>

            <View style={styles.journalActionPill}>
              <CaptionText color="primary" style={styles.journalActionText}>
                {journalActionLabel}
              </CaptionText>
              <Feather
                name="arrow-right"
                size={14}
                color={colors.primary}
              />
            </View>
          </Pressable>
        </View>
      </AppCard>
    );
  });

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  mediaWrapper: {
    width: '100%',
    height: 148,
    backgroundColor: colors.surfaceSubtle,
    position: 'relative',
  },
  mediaPressable: {
    width: '100%',
    height: '100%',
  },
  pressedMedia: {
    opacity: 0.92,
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
  fallbackEmoji: {
    fontSize: 48,
    lineHeight: 56,
  },
  regionPill: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    backgroundColor: colors.whiteAlpha92,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  favoriteOverlay: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
  },
  infoSection: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flagEmoji: {
    marginRight: spacing.sm,
  },
  name: {
    flex: 1,
    marginRight: spacing.sm,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  pinIcon: {
    marginRight: spacing.xs + 2,
  },
  locationText: {
    flex: 1,
  },
  journalBar: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background,
  },
  journalLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: spacing.md,
  },
  journalIconBadge: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm + 2,
  },
  journalActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    gap: spacing.xs,
  },
  journalActionText: {
    fontWeight: '600',
  },
  pressedRow: {
    backgroundColor: colors.surfaceSubtle,
  },
});
