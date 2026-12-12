import React, { useState } from 'react';
import {
  Image,
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import {
  AppCard,
  AppText,
  BodyText,
  CaptionText,
  OutlineButton,
  PrimaryButton,
} from '@/components';
import { CURATED_COUNTRY_IMAGES } from '@/features/countries/utils/countryFilters';
import { fontFamilies, radius, shadows, spacing, useAppTheme } from '@/theme';
import { VisitingPlace } from '../types';

export interface PlaceCardProps {
  place: VisitingPlace;
  isWishlisted: boolean;
  onToggleWishlist: (place: VisitingPlace) => void;
  /** Optional tap handler (e.g. open parent country from Favourites). */
  onPressPlace?: (place: VisitingPlace) => void;
  /** Show the parent country badge (useful inside the Favourites tab). */
  showCountryTag?: boolean;
  /**
   * - `carousel`: Vertical card sized for horizontal scrolling on CountryDetails.
   * - `compact`: Horizontal card matching FavouriteCountryCard in Favourites.
   * - `list`: Full-width vertical card.
   */
  variant?: 'carousel' | 'compact' | 'list';
}

const COMPACT_CARD_HEIGHT = 112;
const COMPACT_MEDIA_WIDTH = 104;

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

  if (variant === 'compact') {
    return (
      <AppCard
        padding="none"
        borderRadiusSize="lg"
        shadow="sm"
        style={styles.compactCard}
      >
        <View style={styles.compactRow} testID={`place-card-${place.id}`}>
          <Pressable
            onPress={onPressPlace ? () => onPressPlace(place) : undefined}
            accessibilityRole="button"
            accessibilityLabel={`View ${place.name} in ${place.countryName}`}
            style={({ pressed }) => [
              styles.compactMedia,
              { backgroundColor: colors.surfaceSubtle },
              pressed ? styles.pressed : undefined,
            ]}
          >
            {imageSource ? (
              <Image
                source={imageSource}
                style={styles.compactImage}
                resizeMode="cover"
                onError={() => setRemoteFailed(true)}
                accessibilityLabel={place.name}
              />
            ) : (
              <View
                style={[
                  styles.placeholder,
                  { backgroundColor: colors.primarySoft },
                ]}
              >
                <Feather name="map-pin" size={24} color={colors.primary} />
              </View>
            )}
          </Pressable>

          <View style={styles.compactContent}>
            <View style={styles.compactTopRow}>
              <Pressable
                onPress={onPressPlace ? () => onPressPlace(place) : undefined}
                accessibilityRole="button"
                accessibilityLabel={`${place.name}, ${place.countryName}`}
                style={({ pressed }) => [
                  styles.compactTitleBlock,
                  pressed ? styles.pressed : undefined,
                ]}
              >
                <AppText
                  variant="body"
                  color="textPrimary"
                  numberOfLines={1}
                  style={styles.compactName}
                >
                  {place.name}
                </AppText>
                <CaptionText
                  color="textSecondary"
                  numberOfLines={1}
                  style={styles.compactCountry}
                >
                  {place.countryName}
                </CaptionText>
              </Pressable>

              <Pressable
                onPress={() => onToggleWishlist(place)}
                accessibilityRole="button"
                accessibilityLabel={
                  isWishlisted
                    ? `Remove ${place.name} from wishlist`
                    : `Add ${place.name} to wishlist`
                }
                testID={`place-wishlist-btn-${place.id}`}
                hitSlop={10}
                style={({ pressed }) => [
                  styles.compactBookmarkButton,
                  {
                    backgroundColor: isWishlisted
                      ? colors.primary
                      : colors.surfaceSubtle,
                  },
                  pressed ? styles.bookmarkPressed : undefined,
                ]}
              >
                <Feather
                  name="bookmark"
                  size={14}
                  color={isWishlisted ? colors.textOnPrimary : colors.primary}
                />
              </Pressable>
            </View>

            <View style={styles.compactBottomRow}>
              <CaptionText
                color="textSecondary"
                numberOfLines={1}
                style={styles.compactDesc}
              >
                {place.description}
              </CaptionText>

              {onPressPlace ? (
                <Pressable
                  onPress={() => onPressPlace(place)}
                  accessibilityRole="button"
                  accessibilityLabel={`Explore ${place.countryName}`}
                  hitSlop={10}
                  style={({ pressed }) => [
                    styles.compactAction,
                    pressed ? styles.pressed : undefined,
                  ]}
                >
                  <CaptionText
                    color="primary"
                    style={styles.compactActionText}
                  >
                    Explore
                  </CaptionText>
                  <Feather
                    name="chevron-right"
                    size={14}
                    color={colors.primary}
                  />
                </Pressable>
              ) : null}
            </View>
          </View>
        </View>
      </AppCard>
    );
  }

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
  compactCard: {
    width: '100%',
  },
  compactRow: {
    flexDirection: 'row',
    height: COMPACT_CARD_HEIGHT,
  },
  compactMedia: {
    width: COMPACT_MEDIA_WIDTH,
    height: COMPACT_CARD_HEIGHT,
  },
  compactImage: {
    width: COMPACT_MEDIA_WIDTH,
    height: COMPACT_CARD_HEIGHT,
  },
  compactContent: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md - 2,
    justifyContent: 'space-between',
  },
  compactTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  compactTitleBlock: {
    flex: 1,
    marginRight: spacing.sm,
  },
  compactName: {
    fontFamily: fontFamilies.semibold,
  },
  compactCountry: {
    marginTop: 2,
  },
  compactBookmarkButton: {
    width: 30,
    height: 30,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookmarkPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.92 }],
  },
  compactBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  compactDesc: {
    flex: 1,
    marginRight: spacing.sm,
  },
  compactAction: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  compactActionText: {
    fontFamily: fontFamilies.semibold,
    marginRight: 2,
  },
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
    opacity: 0.85,
  },
});
