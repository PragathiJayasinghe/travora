import React, { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppCard, AppText, CaptionText } from '@/components';
import { colors, radius, spacing } from '@/theme';
import { Country } from '../types/country.types';

export interface CountryIdentityCardProps {
  country: Country;
  isFavorite: boolean;
}

/**
 * Overlapping identity card showing the country flag, common name,
 * official name, and live saved status indicator.
 */
export const CountryIdentityCard: React.FC<CountryIdentityCardProps> = ({
  country,
  isFavorite,
}) => {
  const [flagError, setFlagError] = useState(false);

  return (
    <AppCard
      padding="lg"
      borderRadiusSize="xl"
      shadow="md"
      style={styles.card}
    >
      <View style={styles.row} testID="country-identity-card">
        <View style={styles.flagBox}>
          {country.flagUrl && !flagError ? (
            <Image
              source={{ uri: country.flagUrl }}
              style={styles.flagImage}
              resizeMode="cover"
              onError={() => setFlagError(true)}
              accessibilityLabel={country.flagAlt}
            />
          ) : (
            <AppText variant="h2">{country.flagEmoji}</AppText>
          )}
        </View>

        <View style={styles.textBlock}>
          <View style={styles.nameRow}>
            <AppText
              variant="h1"
              color="textPrimary"
              accessibilityRole="header"
              style={styles.name}
            >
              {country.name}
            </AppText>
          </View>
          <CaptionText color="textSecondary" numberOfLines={2}>
            {country.officialName}
          </CaptionText>
        </View>

        {isFavorite ? (
          <View style={styles.savedPill} testID="country-saved-badge">
            <Feather
              name="heart"
              size={12}
              color={colors.primary}
              style={styles.savedIcon}
            />
            <CaptionText color="primary">Saved</CaptionText>
          </View>
        ) : null}
      </View>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  card: {
    marginTop: -spacing.xl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flagBox: {
    width: 56,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  flagImage: {
    width: '100%',
    height: '100%',
  },
  textBlock: {
    flex: 1,
    marginRight: spacing.sm,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  name: {
    flexShrink: 1,
  },
  savedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
  },
  savedIcon: {
    marginRight: spacing.xs,
  },
});
