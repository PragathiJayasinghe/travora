import React, { useState } from 'react';
import {
  Image,
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppCard, AppText, CaptionText, IconButton } from '@/components';
import { colors, radius, spacing } from '@/theme';
import { Country } from '../types/country.types';

export interface ExploreFeaturedCardProps {
  country: Country;
  imageSource?: ImageSourcePropType;
  badge?: string;
  isFavorite: boolean;
  onToggleFavorite: (cca3: string) => void;
  onPress: (cca3: string) => void;
}

function buildFactualSummary(country: Country): string {
  const parts: string[] = [];
  if (country.capital) {
    parts.push(`Capital: ${country.capital}`);
  }
  if (country.subregion) {
    parts.push(country.subregion);
  } else if (country.region) {
    parts.push(country.region);
  }
  return parts.join(' · ');
}

/**
 * Large photographic featured destination card backed by live REST Countries
 * data with graceful fallback to the country's flag if photography fails.
 */
export const ExploreFeaturedCard: React.FC<ExploreFeaturedCardProps> = ({
  country,
  imageSource,
  badge,
  isFavorite,
  onToggleFavorite,
  onPress,
}) => {
  const [primaryImageFailed, setPrimaryImageFailed] = useState(false);
  const [flagImageFailed, setFlagImageFailed] = useState(false);

  const summary = buildFactualSummary(country);
  const resolvedSource: ImageSourcePropType | null =
    imageSource && !primaryImageFailed
      ? imageSource
      : country.flagUrl && !flagImageFailed
        ? { uri: country.flagUrl }
        : null;

  return (
    <AppCard
      padding="none"
      borderRadiusSize="xl"
      shadow="md"
      bordered={false}
      style={styles.card}
    >
      <View style={styles.media} testID="featured-destination-card">
        <Pressable
          onPress={() => onPress(country.cca3)}
          accessibilityRole="button"
          accessibilityLabel={`Featured destination: ${country.name}, ${country.region}`}
          style={({ pressed }) => [
            styles.cardPressable,
            pressed ? styles.pressed : undefined,
          ]}
        >
          {resolvedSource ? (
            <Image
              source={resolvedSource}
              style={[StyleSheet.absoluteFill, styles.image]}
              resizeMode="cover"
              onError={() => {
                if (imageSource && !primaryImageFailed) {
                  setPrimaryImageFailed(true);
                } else {
                  setFlagImageFailed(true);
                }
              }}
            />
          ) : (
            <View style={[StyleSheet.absoluteFill, styles.fallback]}>
              <AppText variant="display">{country.flagEmoji}</AppText>
            </View>
          )}

          <View style={[StyleSheet.absoluteFill, styles.scrim]} />

          <View style={styles.topRow}>
            {badge ? (
              <View style={styles.badge}>
                <CaptionText color="textOnPrimary">{badge}</CaptionText>
              </View>
            ) : (
              <View />
            )}
          </View>

          <View style={styles.bottomRow}>
            <View style={styles.bottomText}>
              <View style={styles.regionRow}>
                <AppText variant="bodySmall" style={styles.flag}>
                  {country.flagEmoji}
                </AppText>
                <CaptionText color="textOnDark" numberOfLines={1}>
                  {country.region}
                </CaptionText>
              </View>

              <AppText variant="h2" color="textOnDark" numberOfLines={1}>
                {country.name}
              </AppText>

              {summary ? (
                <AppText
                  variant="bodySmall"
                  color="textOnDark"
                  numberOfLines={1}
                  style={styles.summary}
                >
                  {summary}
                </AppText>
              ) : null}
            </View>

            <View style={styles.exploreArrow} accessible={false}>
              <Feather
                name="arrow-up-right"
                size={20}
                color={colors.textPrimary}
              />
            </View>
          </View>
        </Pressable>

        <View style={styles.favoriteOverlay}>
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
            testID={`featured-favorite-${country.cca3}`}
          />
        </View>
      </View>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  media: {
    width: '100%',
    aspectRatio: 16 / 10,
    minHeight: 204,
    backgroundColor: colors.textPrimary,
    position: 'relative',
  },
  cardPressable: {
    flex: 1,
    justifyContent: 'space-between',
  },
  pressed: {
    opacity: 0.93,
  },
  favoriteOverlay: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.textPrimary,
  },
  scrim: {
    backgroundColor: colors.overlay,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.md,
    paddingHorizontal: spacing.md,
  },
  badge: {
    backgroundColor: colors.accent,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 1,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    padding: spacing.lg,
  },
  bottomText: {
    flex: 1,
    marginRight: spacing.md,
  },
  regionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  flag: {
    marginRight: spacing.xs + 2,
  },
  summary: {
    marginTop: spacing.xs,
    opacity: 0.9,
  },
  exploreArrow: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.whiteAlpha92,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
