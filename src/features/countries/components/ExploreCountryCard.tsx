import React, { useState } from 'react';
import { Image, ImageSourcePropType, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppCard, AppText, CaptionText, IconButton } from '@/components';
import { colors, spacing } from '@/theme';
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
 * Displays curated destination photography when available, falling back
 * cleanly to the official REST Countries flag image and then flag emoji.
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

    return (
      <AppCard
        onPress={() => onPress(country.cca3)}
        padding="none"
        borderRadiusSize="lg"
        shadow="sm"
        accessibilityLabel={`${country.name}, ${country.region}`}
        style={styles.card}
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

          <View style={styles.favoriteButton}>
            <IconButton
              icon="heart"
              variant="overlay"
              size="sm"
              iconColor={isFavorite ? 'favoriteActive' : 'textPrimary'}
              onPress={() => onToggleFavorite(country.cca3)}
              accessibilityLabel={
                isFavorite
                  ? `Remove ${country.name} from favourites`
                  : `Add ${country.name} to favourites`
              }
              testID={`country-favorite-${country.cca3}`}
            />
          </View>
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

          <CaptionText color="textSecondary" numberOfLines={1}>
            {country.region}
          </CaptionText>

          {country.capital ? (
            <View style={styles.capitalRow}>
              <Feather
                name="map-pin"
                size={11}
                color={colors.textMuted}
                style={styles.pinIcon}
              />
              <CaptionText color="textMuted" numberOfLines={1} style={styles.capital}>
                {country.capital}
              </CaptionText>
            </View>
          ) : null}
        </View>
      </AppCard>
    );
  },
);

const styles = StyleSheet.create({
  card: {
    flex: 1,
  },
  media: {
    height: 104,
    width: '100%',
    backgroundColor: colors.surfaceSubtle,
    position: 'relative',
  },
  flagImage: {
    width: '100%',
    height: '100%',
  },
  flagFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favoriteButton: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
  },
  body: {
    padding: spacing.md,
    gap: 2,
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
    fontWeight: '600',
  },
  capitalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  pinIcon: {
    marginRight: spacing.xs,
  },
  capital: {
    flex: 1,
  },
});
