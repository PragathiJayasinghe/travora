import React from 'react';
import {
  Image,
  ImageSourcePropType,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors, radius, spacing } from '@/theme';
import { AppCard } from '../common/AppCard';
import { AppText, BodyText, CaptionText } from '../common/AppText';
import { IconButton } from '../common/IconButton';

export interface DestinationCardProps {
  title: string;
  country: string;
  countryFlag?: string;
  image?: ImageSourcePropType;
  description?: string;
  rating?: number;
  tag?: string;
  isFavorite?: boolean;
  onFavoritePress?: () => void;
  onPress?: () => void;
  width?: number;
  style?: StyleProp<ViewStyle>;
}

export const DestinationCard: React.FC<DestinationCardProps> = ({
  title,
  country,
  countryFlag,
  image,
  description,
  rating,
  tag,
  isFavorite = false,
  onFavoritePress,
  onPress,
  width,
  style,
}) => {
  return (
    <AppCard
      onPress={onPress}
      padding="none"
      shadow="sm"
      accessibilityLabel={`${title}, ${country}`}
      style={[width ? { width } : styles.fullWidth, style]}
    >
      <View style={styles.imageContainer}>
        {image ? (
          <Image source={image} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Feather name="image" size={28} color={colors.textMuted} />
          </View>
        )}

        {tag ? (
          <View style={styles.tagBadge}>
            <CaptionText color="accent">{tag}</CaptionText>
          </View>
        ) : null}

        {onFavoritePress ? (
          <View style={styles.favoriteButton}>
            <IconButton
              icon="heart"
              variant="overlay"
              size="sm"
              iconColor={isFavorite ? 'favoriteActive' : 'textPrimary'}
              onPress={onFavoritePress}
              accessibilityLabel={
                isFavorite
                  ? `Remove ${title} from favourites`
                  : `Add ${title} to favourites`
              }
            />
          </View>
        ) : null}
      </View>

      <View style={styles.content}>
        <View style={styles.topRow}>
          <AppText
            variant="h3"
            color="textPrimary"
            numberOfLines={1}
            style={styles.title}
          >
            {title}
          </AppText>
          {typeof rating === 'number' ? (
            <View style={styles.ratingRow}>
              <Feather
                name="star"
                size={14}
                color={colors.warning}
                style={styles.starIcon}
              />
              <CaptionText color="textPrimary">{rating.toFixed(1)}</CaptionText>
            </View>
          ) : null}
        </View>

        <View style={styles.countryRow}>
          {countryFlag ? (
            <AppText variant="bodySmall" style={styles.flag}>
              {countryFlag}
            </AppText>
          ) : (
            <Feather
              name="map-pin"
              size={13}
              color={colors.textSecondary}
              style={styles.pinIcon}
            />
          )}
          <CaptionText color="textSecondary" numberOfLines={1}>
            {country}
          </CaptionText>
        </View>

        {description ? (
          <BodyText small numberOfLines={2} style={styles.description}>
            {description}
          </BodyText>
        ) : null}
      </View>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  fullWidth: {
    width: '100%',
  },
  imageContainer: {
    height: 156,
    width: '100%',
    backgroundColor: colors.surfaceSubtle,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagBadge: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    backgroundColor: colors.whiteAlpha92,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
  },
  favoriteButton: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
  },
  content: {
    padding: spacing.lg,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    flex: 1,
    marginRight: spacing.sm,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starIcon: {
    marginRight: spacing.xs,
  },
  countryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  flag: {
    marginRight: spacing.xs + 2,
  },
  pinIcon: {
    marginRight: spacing.xs,
  },
  description: {
    marginTop: spacing.sm,
  },
});
