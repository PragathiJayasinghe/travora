import React, { useState } from 'react';
import { Image, ImageSourcePropType, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, BackButton, IconButton } from '@/components';
import { colors, radius, spacing } from '@/theme';
import { Country } from '../types/country.types';

export interface CountryHeroProps {
  country: Country;
  destinationImage?: ImageSourcePropType;
  isFavorite: boolean;
  onBackPress: () => void;
  onToggleFavorite: () => void;
}

/**
 * Full-bleed landscape destination hero with floating Back and Favourite
 * overlay buttons and graceful fallback to the country's official flag.
 */
export const CountryHero: React.FC<CountryHeroProps> = ({
  country,
  destinationImage,
  isFavorite,
  onBackPress,
  onToggleFavorite,
}) => {
  const insets = useSafeAreaInsets();
  const [photoFailed, setPhotoFailed] = useState(false);
  const [flagFailed, setFlagFailed] = useState(false);

  const resolvedSource: ImageSourcePropType | null =
    destinationImage && !photoFailed
      ? destinationImage
      : country.flagUrl && !flagFailed
        ? { uri: country.flagUrl }
        : null;

  return (
    <View style={styles.container} testID="country-hero">
      {resolvedSource ? (
        <Image
          source={resolvedSource}
          style={[StyleSheet.absoluteFill, styles.image]}
          resizeMode="cover"
          onError={() => {
            if (destinationImage && !photoFailed) {
              setPhotoFailed(true);
            } else {
              setFlagFailed(true);
            }
          }}
          accessibilityLabel={
            destinationImage && !photoFailed
              ? `Destination view of ${country.name}`
              : country.flagAlt
          }
        />
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.fallback]}>
          <AppText variant="display" style={styles.fallbackEmoji}>
            {country.flagEmoji}
          </AppText>
        </View>
      )}

      <View style={[StyleSheet.absoluteFill, styles.scrim]} />

      <View
        style={[
          styles.headerActions,
          { paddingTop: Math.max(insets.top, spacing.md) + spacing.xs },
        ]}
      >
        <BackButton
          variant="overlay"
          onPress={onBackPress}
          accessibilityLabel="Go back"
        />

        <IconButton
          icon="heart"
          variant={isFavorite ? 'filled' : 'overlay'}
          size="sm"
          iconColor={isFavorite ? 'textOnPrimary' : 'textPrimary'}
          onPress={onToggleFavorite}
          accessibilityLabel={
            isFavorite
              ? `Remove ${country.name} from favourites`
              : `Add ${country.name} to favourites`
          }
          accessibilityState={{ selected: isFavorite }}
          testID="country-details-favorite-button"
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 270,
    backgroundColor: colors.textPrimary,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    overflow: 'hidden',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  fallbackEmoji: {
    fontSize: 56,
    lineHeight: 68,
  },
  scrim: {
    backgroundColor: colors.overlayLight,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
  },
});
