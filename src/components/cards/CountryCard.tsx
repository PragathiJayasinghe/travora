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

export interface CountryCardProps {
  name: string;
  flag: string;
  region?: string;
  description?: string;
  metadata?: string;
  image?: ImageSourcePropType;
  isFavorite?: boolean;
  onFavoritePress?: () => void;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export const CountryCard: React.FC<CountryCardProps> = ({
  name,
  flag,
  region,
  description,
  metadata,
  image,
  isFavorite = false,
  onFavoritePress,
  onPress,
  style,
}) => {
  return (
    <AppCard
      onPress={onPress}
      padding="none"
      shadow="sm"
      accessibilityLabel={`${name}${region ? `, ${region}` : ''}`}
      style={[styles.card, style]}
    >
      {image ? (
        <View style={styles.imageWrapper}>
          <Image source={image} style={styles.image} resizeMode="cover" />
          <View style={styles.flagBadge}>
            <AppText variant="body">{flag}</AppText>
          </View>
          {onFavoritePress ? (
            <View style={styles.favoriteOverlay}>
              <IconButton
                icon="heart"
                variant="overlay"
                size="sm"
                iconColor={isFavorite ? 'favoriteActive' : 'textPrimary'}
                onPress={onFavoritePress}
                accessibilityLabel={
                  isFavorite
                    ? `Remove ${name} from favourites`
                    : `Add ${name} to favourites`
                }
              />
            </View>
          ) : null}
        </View>
      ) : null}

      <View style={styles.body}>
        <View style={styles.headerRow}>
          <View style={styles.titleBlock}>
            <View style={styles.nameRow}>
              {!image ? (
                <AppText variant="h2" style={styles.inlineFlag}>
                  {flag}
                </AppText>
              ) : null}
              <AppText variant="h3" color="textPrimary" numberOfLines={1} style={styles.name}>
                {name}
              </AppText>
            </View>

            {region ? (
              <View style={styles.regionRow}>
                <Feather
                  name="map-pin"
                  size={12}
                  color={colors.textSecondary}
                  style={styles.metaIcon}
                />
                <CaptionText color="textSecondary" numberOfLines={1}>
                  {region}
                </CaptionText>
              </View>
            ) : null}
          </View>

          {!image && onFavoritePress ? (
            <IconButton
              icon="heart"
              variant="tinted"
              size="sm"
              iconColor={isFavorite ? 'favoriteActive' : 'primary'}
              onPress={onFavoritePress}
              accessibilityLabel={
                isFavorite
                  ? `Remove ${name} from favourites`
                  : `Add ${name} to favourites`
              }
            />
          ) : null}
        </View>

        {description ? (
          <BodyText small numberOfLines={2} style={styles.description}>
            {description}
          </BodyText>
        ) : null}

        {metadata ? (
          <View style={styles.footer}>
            <View style={styles.metadataPill}>
              <CaptionText color="accent">{metadata}</CaptionText>
            </View>
            {onPress ? (
              <Feather
                name="chevron-right"
                size={18}
                color={colors.textSecondary}
              />
            ) : null}
          </View>
        ) : null}
      </View>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  imageWrapper: {
    height: 140,
    width: '100%',
    backgroundColor: colors.surfaceSubtle,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  flagBadge: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    backgroundColor: colors.whiteAlpha92,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
  },
  favoriteOverlay: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
  },
  body: {
    padding: spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
  inlineFlag: {
    marginRight: spacing.sm,
  },
  name: {
    flexShrink: 1,
  },
  regionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  metaIcon: {
    marginRight: spacing.xs,
  },
  description: {
    marginTop: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  metadataPill: {
    backgroundColor: colors.accentSoft,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },
});
