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
import { AppText, CaptionText } from '../common/AppText';
import { IconButton } from '../common/IconButton';

export interface FeaturedDestinationCardProps {
  title: string;
  country: string;
  countryFlag?: string;
  image?: ImageSourcePropType;
  subtitle?: string;
  badge?: string;
  rating?: number;
  isFavorite?: boolean;
  onFavoritePress?: () => void;
  onPress?: () => void;
  width?: number;
  height?: number;
  style?: StyleProp<ViewStyle>;
}

export const FeaturedDestinationCard: React.FC<FeaturedDestinationCardProps> = ({
  title,
  country,
  countryFlag,
  image,
  subtitle,
  badge = 'Featured',
  rating,
  isFavorite = false,
  onFavoritePress,
  onPress,
  width = 280,
  height = 220,
  style,
}) => {
  return (
    <AppCard
      onPress={onPress}
      padding="none"
      borderRadiusSize="xl"
      shadow="md"
      bordered={false}
      accessibilityLabel={`Featured destination: ${title}, ${country}`}
      style={[{ width, height }, style]}
    >
      <View style={styles.media}>
        {image ? (
          <Image
            source={image}
            style={[StyleSheet.absoluteFill, styles.image]}
            resizeMode="cover"
          />
        ) : (
          <View style={[StyleSheet.absoluteFill, styles.placeholder]}>
            <Feather name="globe" size={36} color={colors.secondary} />
          </View>
        )}

        <View style={[StyleSheet.absoluteFill, styles.scrim]} />

        <View style={styles.topBar}>
          {badge ? (
            <View style={styles.badge}>
              <CaptionText color="textOnPrimary">{badge}</CaptionText>
            </View>
          ) : (
            <View />
          )}

          {onFavoritePress ? (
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
          ) : null}
        </View>

        <View style={styles.bottomContent}>
          <View style={styles.countryRow}>
            {countryFlag ? (
              <AppText variant="bodySmall" style={styles.flag}>
                {countryFlag}
              </AppText>
            ) : (
              <Feather
                name="map-pin"
                size={13}
                color={colors.textOnDark}
                style={styles.pinIcon}
              />
            )}
            <CaptionText color="textOnDark" numberOfLines={1}>
              {country}
            </CaptionText>
            {typeof rating === 'number' ? (
              <View style={styles.ratingBadge}>
                <Feather
                  name="star"
                  size={12}
                  color={colors.warning}
                  style={styles.starIcon}
                />
                <CaptionText color="textOnDark">
                  {rating.toFixed(1)}
                </CaptionText>
              </View>
            ) : null}
          </View>

          <AppText variant="h2" color="textOnDark" numberOfLines={1}>
            {title}
          </AppText>

          {subtitle ? (
            <AppText
              variant="bodySmall"
              color="textOnDark"
              numberOfLines={1}
              style={styles.subtitle}
            >
              {subtitle}
            </AppText>
          ) : null}
        </View>
      </View>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  media: {
    flex: 1,
    backgroundColor: colors.textPrimary,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.textPrimary,
  },
  scrim: {
    backgroundColor: colors.overlay,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  badge: {
    backgroundColor: colors.accent,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  bottomContent: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    bottom: spacing.lg,
  },
  countryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  flag: {
    marginRight: spacing.xs + 2,
  },
  pinIcon: {
    marginRight: spacing.xs,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: spacing.sm,
    backgroundColor: colors.overlayLight,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  starIcon: {
    marginRight: spacing.xs,
  },
  subtitle: {
    marginTop: spacing.xs,
    opacity: 0.9,
  },
});
