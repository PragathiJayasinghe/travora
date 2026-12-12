import React, { useState } from 'react';
import { Image, ImageSourcePropType, Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppText, BodyText, CaptionText, OutlineButton, PrimaryButton } from '@/components';
import { CURATED_COUNTRY_IMAGES } from '@/features/countries/utils/countryFilters';
import { radius, shadows, spacing, useAppTheme } from '@/theme';
import { VisitingPlace } from '../types';

export interface PlaceCardProps {
  place: VisitingPlace;
  isWishlisted: boolean;
  onToggleWishlist: (place: VisitingPlace) => void;
  /** Optional tap handler (e.g. open parent country from Favourites). */
  onPressPlace?: (place: VisitingPlace) => void;
  /** Show the parent country badge (useful inside the Favourites tab). */
  showCountryTag?: boolean;
  /** Use a compact horizontal-scroll width on CountryDetails. */
  variant?: 'carousel' | 'list';
}

export const PlaceCard: React.FC<PlaceCardProps> = ({
  place,
  isWishlisted,
  onToggleWishlist,
  onPressPlace,
  showCountryTag = false,
  variant = 'list',
}) => {
  const { colors } = useAppTheme();
  const [remoteFailed, setRemoteFailed] = useState(false);

  const fallbackLocal: ImageSourcePropType | undefined =
    place.fallbackCountryImageCode
      ? CURATED_COUNTRY_IMAGES[place.fallbackCountryImageCode]
      : undefined;

  const imageSource: ImageSourcePropType | undefined =
    place.imageUrl && !remoteFailed
      ? { uri: place.imageUrl }
      : fallbackLocal;

  const content = (
    <View
      style={[
        styles.card,
        variant === 'carousel' && styles.carouselCard,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
      testID={`place-card-${place.id}`}
    >
      <View
        style={[
          styles.imageContainer,
          variant === 'carousel' ? styles.carouselImage : styles.listImage,
          { backgroundColor: colors.surfaceSubtle },
        ]}
      >
        {imageSource ? (
          <Image
            source={imageSource}
            style={styles.image}
            resizeMode="cover"
            onError={() => setRemoteFailed(true)}
            accessibilityLabel={place.name}
          />
        ) : (
          <View style={styles.placeholder}>
            <Feather name="map-pin" size={28} color={colors.textMuted} />
          </View>
        )}

        {showCountryTag ? (
          <View
            style={[
              styles.countryBadge,
              { backgroundColor: colors.surface },
            ]}
          >
            <Feather name="map-pin" size={11} color={colors.primary} />
            <CaptionText
              color="textPrimary"
              numberOfLines={1}
              style={styles.countryBadgeText}
            >
              {place.countryName}
            </CaptionText>
          </View>
        ) : null}
      </View>

      <View style={styles.body}>
        <AppText
          variant="h3"
          color="textPrimary"
          numberOfLines={2}
          style={styles.title}
        >
          {place.name}
        </AppText>

        <BodyText
          small
          color="textSecondary"
          numberOfLines={3}
          style={styles.description}
        >
          {place.description}
        </BodyText>

        <View style={styles.actionRow}>
          {isWishlisted ? (
            <OutlineButton
              label="In Wishlist"
              leadingIcon="check"
              size="sm"
              fullWidth
              onPress={() => onToggleWishlist(place)}
              accessibilityLabel={`Remove ${place.name} from wishlist`}
              testID={`place-wishlist-btn-${place.id}`}
            />
          ) : (
            <PrimaryButton
              label="Add to Wishlist"
              leadingIcon="bookmark"
              size="sm"
              fullWidth
              onPress={() => onToggleWishlist(place)}
              accessibilityLabel={`Add ${place.name} to wishlist`}
              testID={`place-wishlist-btn-${place.id}`}
            />
          )}
        </View>
      </View>
    </View>
  );

  if (onPressPlace) {
    return (
      <Pressable
        onPress={() => onPressPlace(place)}
        accessibilityRole="button"
        accessibilityLabel={`View ${place.name} in ${place.countryName}`}
        style={({ pressed }) => (pressed ? styles.pressed : undefined)}
      >
        {content}
      </Pressable>
    );
  }

  return content;
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: radius.lg,
    overflow: 'hidden',
    ...shadows.sm,
  },
  carouselCard: {
    width: 272,
  },
  imageContainer: {
    width: '100%',
    position: 'relative',
  },
  carouselImage: {
    height: 152,
  },
  listImage: {
    height: 168,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countryBadge: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
    ...shadows.sm,
  },
  countryBadgeText: {
    fontWeight: '600',
  },
  body: {
    padding: spacing.md,
    flex: 1,
    justifyContent: 'space-between',
  },
  title: {
    marginBottom: spacing.xs,
  },
  description: {
    lineHeight: 20,
  },
  actionRow: {
    marginTop: spacing.md,
  },
  pressed: {
    opacity: 0.92,
  },
});
