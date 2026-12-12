import React, { useState } from 'react';
import {
  Image,
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppCard, AppText, CaptionText } from '@/components';
import { CURATED_COUNTRY_IMAGES } from '@/features/countries/utils/countryFilters';
import { fontFamilies, radius, spacing, useAppTheme } from '@/theme';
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

const CARD_HEIGHT = 112;
const MEDIA_WIDTH = 104;

/**
 * Compact horizontal favourite country card matching Travora's reference layout:
 * left destination thumbnail, right country info + blue heart button, and
 * bottom journal count + "Travel notes >" / "Add note >" action.
 * Uses sibling Pressables (never nested) so every tap target works reliably.
 */
export const FavouriteCountryCard: React.FC<FavouriteCountryCardProps> =
  React.memo(({ item, onPressCountry, onPressJournal, onRemoveFavorite }) => {
    const { colors } = useAppTheme();
    const { cca3, country, journalCount } = item;
    const curatedImage = CURATED_COUNTRY_IMAGES[cca3];

    const [photoFailed, setPhotoFailed] = useState(false);
    const [flagFailed, setFlagFailed] = useState(false);

    const displayName = country?.name ?? cca3;
    const flagEmoji = country?.flagEmoji ?? '🌍';
    const locationParts = [
      country?.capital,
      country?.subregion || country?.region,
    ].filter(Boolean);
    const locationText = locationParts.join(' · ') || 'Details unavailable';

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
        borderRadiusSize="lg"
        shadow="sm"
        style={styles.card}
      >
        <View
          style={styles.row}
          testID={`favourite-country-card-${cca3}`}
        >
          {/* Left destination image -> opens Country Details */}
          <Pressable
            onPress={() => onPressCountry(cca3)}
            accessibilityRole="button"
            accessibilityLabel={`View details for ${displayName}`}
            testID={`favourite-open-details-${cca3}`}
            style={({ pressed }) => [
              styles.media,
              { backgroundColor: colors.surfaceSubtle },
              pressed ? styles.pressed : undefined,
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
              <View
                style={[
                  styles.fallbackMedia,
                  { backgroundColor: colors.primarySoft },
                ]}
              >
                <AppText variant="h1">{flagEmoji}</AppText>
              </View>
            )}
          </Pressable>

          {/* Right info & journal bar */}
          <View style={styles.content}>
            <View style={styles.topRow}>
              <Pressable
                onPress={() => onPressCountry(cca3)}
                accessibilityRole="button"
                accessibilityLabel={`${displayName}, ${locationText}`}
                style={({ pressed }) => [
                  styles.titleBlock,
                  pressed ? styles.pressed : undefined,
                ]}
              >
                <View style={styles.nameRow}>
                  <AppText variant="bodySmall" style={styles.flagEmoji}>
                    {flagEmoji}
                  </AppText>
                  <AppText
                    variant="body"
                    color="textPrimary"
                    numberOfLines={1}
                    style={styles.name}
                  >
                    {displayName}
                  </AppText>
                </View>

                <CaptionText
                  color="textSecondary"
                  numberOfLines={1}
                  style={styles.locationText}
                >
                  {locationText}
                </CaptionText>
              </Pressable>

              <Pressable
                onPress={() => onRemoveFavorite(cca3, displayName)}
                accessibilityRole="button"
                accessibilityLabel={`Remove ${displayName} from favourites`}
                testID={`favourite-remove-${cca3}`}
                hitSlop={10}
                style={({ pressed }) => [
                  styles.heartButton,
                  { backgroundColor: colors.primary },
                  pressed ? styles.heartPressed : undefined,
                ]}
              >
                <Feather name="heart" size={14} color={colors.textOnPrimary} />
              </Pressable>
            </View>

            <View style={styles.bottomRow}>
              <CaptionText
                color={journalCount > 0 ? 'accent' : 'textSecondary'}
                numberOfLines={1}
                style={styles.journalCount}
                testID={`favourite-journal-count-${cca3}`}
              >
                {journalLabel}
              </CaptionText>

              <Pressable
                onPress={() => onPressJournal(cca3)}
                accessibilityRole="button"
                accessibilityLabel={`${journalActionLabel} for ${displayName}`}
                testID={`favourite-journal-action-${cca3}`}
                hitSlop={10}
                style={({ pressed }) => [
                  styles.journalAction,
                  pressed ? styles.pressed : undefined,
                ]}
              >
                <CaptionText color="primary" style={styles.journalActionText}>
                  {journalActionLabel}
                </CaptionText>
                <Feather
                  name="chevron-right"
                  size={14}
                  color={colors.primary}
                />
              </Pressable>
            </View>
          </View>
        </View>
      </AppCard>
    );
  });

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    height: CARD_HEIGHT,
  },
  media: {
    width: MEDIA_WIDTH,
    height: CARD_HEIGHT,
  },
  image: {
    width: MEDIA_WIDTH,
    height: CARD_HEIGHT,
  },
  fallbackMedia: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md - 2,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  titleBlock: {
    flex: 1,
    marginRight: spacing.sm,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flagEmoji: {
    marginRight: spacing.xs + 2,
  },
  name: {
    flex: 1,
    fontFamily: fontFamilies.semibold,
  },
  locationText: {
    marginTop: 2,
  },
  heartButton: {
    width: 30,
    height: 30,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.92 }],
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  journalCount: {
    flex: 1,
    marginRight: spacing.sm,
  },
  journalAction: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  journalActionText: {
    fontFamily: fontFamilies.semibold,
    marginRight: 2,
  },
  pressed: {
    opacity: 0.7,
  },
});
