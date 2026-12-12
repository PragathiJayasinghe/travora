import React, { useState } from 'react';
import {
  Image,
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { AppCard, AppText, CaptionText, IconButton } from '@/components';
import { colors, fontFamilies, spacing } from '@/theme';
import { Country } from '../types/country.types';

export interface ExploreCountryCardProps {
  country: Country;
  destinationImage?: ImageSourcePropType;
  isFavorite: boolean;
  onToggleFavorite: (cca3: string) => void;
  onPress: (cca3: string) => void;
}

/**
 * Compact 2-column country card shared across Explore and Search grids.
 * Uses sibling pressables (never nested) so tapping the favourite heart never
 * triggers navigation to Country Details.
 */
export const ExploreCountryCard: React.FC<ExploreCountryCardProps> = React.memo(
  ({ country, destinationImage, isFavorite, onToggleFavorite, onPress }) => {
    const [photoError, setPhotoError] = useState(false);
    const [flagError, setFlagError] = useState(false);

    const resolvedImage: ImageSourcePropType | null =
      destinationImage && !photoError
        ? destinationImage
        : country.flagUrl && !flagError
          ? { uri: country.flagUrl }
          : null;

    const subtitleText = [country.capital, country.region]
      .filter(Boolean)
      .join(' · ');

    return (
      <AppCard
        padding="none"
        borderRadiusSize="lg"
        shadow="sm"
        style={styles.card}
      >
        <View style={styles.mediaWrapper}>
          <Pressable
            onPress={() => onPress(country.cca3)}
            accessibilityRole="button"
            accessibilityLabel={`${country.name}, ${country.region}`}
            style={({ pressed }) => [
              styles.cardPressable,
              pressed ? styles.pressed : undefined,
            ]}
          >
            <View
              style={styles.media}
              testID={`popular-country-card-${country.cca3}`}
            >
              {resolvedImage ? (
                <Image
                  source={resolvedImage}
                  style={styles.flagImage}
                  resizeMode="cover"
                  onError={() => {
                    if (destinationImage && !photoError) {
                      setPhotoError(true);
                    } else {
                      setFlagError(true);
                    }
                  }}
                  accessibilityLabel={country.flagAlt}
                />
              ) : (
                <View style={styles.flagFallback}>
                  <AppText variant="display">{country.flagEmoji}</AppText>
                </View>
              )}
            </View>

            <View style={styles.body}>
              <View style={styles.titleRow}>
                <AppText variant="bodySmall" style={styles.flagEmoji}>
                  {country.flagEmoji}
                </AppText>
                <AppText
                  variant="body"
                  color="textPrimary"
                  numberOfLines={1}
                  style={styles.name}
                >
                  {country.name}
                </AppText>
              </View>

              <CaptionText
                color="textSecondary"
                numberOfLines={1}
                style={styles.subtitle}
              >
                {subtitleText || 'Explore destination'}
              </CaptionText>
            </View>
          </Pressable>

          <View style={styles.favoriteButton}>
            <IconButton
              icon="heart"
              variant={isFavorite ? 'filled' : 'overlay'}
              size="sm"
              iconColor={isFavorite ? 'textOnPrimary' : 'textPrimary'}
              onPress={() => onToggleFavorite(country.cca3)}
              accessibilityLabel={
                isFavorite
                  ? `Remove ${country.name} from favourites`
                  : `Add ${country.name} to favourites`
              }
              accessibilityState={{ selected: isFavorite }}
              testID={`country-favorite-${country.cca3}`}
            />
          </View>
        </View>
      </AppCard>
    );
  },
);

const styles = StyleSheet.create({
  card: {
    flex: 1,
  },
  mediaWrapper: {
    flex: 1,
    position: 'relative',
  },
  cardPressable: {
    flex: 1,
  },
  pressed: {
    opacity: 0.9,
  },
  media: {
    height: 112,
    width: '100%',
    backgroundColor: colors.surfaceSubtle,
  },
  flagImage: {
    width: '100%',
    height: '100%',
  },
  flagFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  favoriteButton: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
  },
  body: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md - 2,
    minHeight: 62,
    justifyContent: 'center',
  },
  titleRow: {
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
  subtitle: {
    marginTop: 3,
  },
});
