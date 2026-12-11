import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AppCard,
  AppHeader,
  AppText,
  AppTextInput,
  BackButton,
  BodyText,
  CaptionText,
  CountryCard,
  DestinationCard,
  Divider,
  EmptyState,
  ErrorState,
  FeaturedDestinationCard,
  HorizontalList,
  IconButton,
  LoadingIndicator,
  MultilineInput,
  OfflineBanner,
  OutlineButton,
  PasswordInput,
  PrimaryButton,
  ScreenContainer,
  ScreenTitle,
  SearchInput,
  SecondaryButton,
  SectionHeader,
  SectionTitle,
  TextButton,
} from '@/components';
import { colors, ColorToken, radius, spacing, SpacingToken } from '@/theme';

interface SwatchItem {
  name: string;
  token: ColorToken;
  hex: string;
}

const COLOR_SWATCHES: readonly SwatchItem[] = [
  { name: 'Primary', token: 'primary', hex: colors.primary },
  { name: 'Secondary', token: 'secondary', hex: colors.secondary },
  { name: 'Background', token: 'background', hex: colors.background },
  { name: 'Surface', token: 'surface', hex: colors.surface },
  { name: 'Primary Text', token: 'textPrimary', hex: colors.textPrimary },
  { name: 'Secondary Text', token: 'textSecondary', hex: colors.textSecondary },
  { name: 'Border', token: 'border', hex: colors.border },
  { name: 'Accent', token: 'accent', hex: colors.accent },
];

const SPACING_TOKENS: readonly SpacingToken[] = [
  'xs',
  'sm',
  'md',
  'lg',
  'xl',
  '2xl',
  '3xl',
];

interface FeaturedSample {
  id: string;
  title: string;
  country: string;
  flag: string;
  subtitle: string;
  badge: string;
  rating: number;
}

const FEATURED_DESTINATIONS: readonly FeaturedSample[] = [
  {
    id: 'kyoto',
    title: 'Kyoto',
    country: 'Japan',
    flag: '🇯🇵',
    subtitle: 'Temples, bamboo groves & autumn foliage',
    badge: 'Trending',
    rating: 4.9,
  },
  {
    id: 'ella',
    title: 'Ella',
    country: 'Sri Lanka',
    flag: '🇱🇰',
    subtitle: 'Misty tea hills & scenic rail bridges',
    badge: 'Editor Pick',
    rating: 4.8,
  },
  {
    id: 'amalfi',
    title: 'Amalfi Coast',
    country: 'Italy',
    flag: '🇮🇹',
    subtitle: 'Cliffside villages over turquoise water',
    badge: 'Featured',
    rating: 4.9,
  },
];

/**
 * Temporary development preview for verifying Travora's UI component library.
 * Replace in App.tsx once real application navigation is set up.
 */
export const ComponentShowcase: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [notes, setNotes] = useState('');
  const [favorites, setFavorites] = useState<Record<string, boolean>>({
    kyoto: true,
    japan: true,
  });
  const [showOffline, setShowOffline] = useState(true);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <ScreenContainer scrollable keyboardAvoiding padded={false}>
      <AppHeader
        title="Travora UI Kit"
        subtitle="Development Preview"
        showBackButton
        onBackPress={() => {}}
        bordered
        rightAccessory={
          <IconButton
            icon="sliders"
            variant="surface"
            size="sm"
            accessibilityLabel="Filter showcase"
            onPress={() => setShowOffline((prev) => !prev)}
          />
        }
      />

      <View style={styles.content}>
        <OfflineBanner
          visible={showOffline}
          onRetry={() => setShowOffline(false)}
          style={styles.sectionGap}
        />

        {/* Colours */}
        <SectionHeader title="Colour Palette" subtitle="Travora core tokens" />
        <View style={styles.swatchGrid}>
          {COLOR_SWATCHES.map((item) => (
            <View key={item.name} style={styles.swatchCard}>
              <View
                style={[
                  styles.swatchPreview,
                  { backgroundColor: colors[item.token] },
                ]}
              />
              <CaptionText color="textPrimary" numberOfLines={1}>
                {item.name}
              </CaptionText>
              <CaptionText color="textSecondary">{item.hex}</CaptionText>
            </View>
          ))}
        </View>

        <Divider spacingSize="xl" />

        {/* Spacing */}
        <SectionHeader title="Spacing Scale" subtitle="4px base grid" />
        <AppCard>
          {SPACING_TOKENS.map((token) => (
            <View key={token} style={styles.spacingRow}>
              <CaptionText color="textPrimary" style={styles.spacingLabel}>
                {token} ({spacing[token]}px)
              </CaptionText>
              <View
                style={[styles.spacingBar, { width: spacing[token] * 4 }]}
              />
            </View>
          ))}
        </AppCard>

        <Divider spacingSize="xl" />

        {/* Typography */}
        <SectionHeader title="Typography" subtitle="Inter typeface scale" />
        <AppCard style={styles.stackSm}>
          <AppText variant="display">Display 32 Bold</AppText>
          <ScreenTitle>Heading 1 — 26 Bold</ScreenTitle>
          <AppText variant="h2">Heading 2 — 22 Semibold</AppText>
          <SectionTitle>Heading 3 — 18 Semibold</SectionTitle>
          <BodyText>
            Body 16 Regular — Discover curated destinations, local culture and
            unforgettable journeys.
          </BodyText>
          <BodyText small>
            Body Small 14 Regular — Helpful secondary descriptions and metadata.
          </BodyText>
          <CaptionText>Caption 12 Medium — LABELS & TAGS</CaptionText>
        </AppCard>

        <Divider spacingSize="xl" />

        {/* Buttons */}
        <SectionHeader title="Buttons" subtitle="Variants, sizes & states" />
        <View style={styles.stackMd}>
          <PrimaryButton
            label="Explore Destinations"
            leadingIcon="compass"
            fullWidth
            onPress={() => {}}
          />
          <SecondaryButton
            label="Save to Itinerary"
            trailingIcon="bookmark"
            fullWidth
            onPress={() => {}}
          />
          <OutlineButton
            label="View Country Guide"
            leadingIcon="map"
            fullWidth
            onPress={() => {}}
          />
          <View style={styles.inlineRow}>
            <TextButton
              label="Learn more"
              trailingIcon="arrow-right"
              onPress={() => {}}
            />
            <PrimaryButton
              label="Loading"
              size="sm"
              loading
              onPress={() => {}}
            />
            <PrimaryButton
              label="Disabled"
              size="sm"
              disabled
              onPress={() => {}}
            />
          </View>
          <View style={styles.inlineRow}>
            <BackButton onPress={() => {}} />
            <IconButton
              icon="heart"
              variant="tinted"
              accessibilityLabel="Favourite"
              onPress={() => {}}
            />
            <IconButton
              icon="share-2"
              variant="surface"
              accessibilityLabel="Share"
              onPress={() => {}}
            />
            <IconButton
              icon="plus"
              variant="filled"
              accessibilityLabel="Add trip"
              onPress={() => {}}
            />
          </View>
        </View>

        <Divider spacingSize="xl" />

        {/* Inputs */}
        <SectionHeader title="Inputs" subtitle="Focus, error & clear states" />
        <View style={styles.stackMd}>
          <SearchInput value={searchQuery} onChangeText={setSearchQuery} />
          <AppTextInput
            label="Email Address"
            placeholder="alex@travora.app"
            leadingIcon="mail"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
            helperText="Used for saving your favourite destinations."
          />
          <AppTextInput
            label="Destination Code"
            placeholder="e.g. NRT"
            leadingIcon="map-pin"
            error="Please enter a valid 3-letter airport code."
          />
          <PasswordInput
            label="Password"
            value={password}
            onChangeText={setPassword}
          />
          <MultilineInput
            label="Travel Notes"
            placeholder="Write packing reminders or must-visit spots..."
            value={notes}
            onChangeText={setNotes}
            maxLength={200}
            showCharCount
          />
        </View>

        <Divider spacingSize="xl" />

        {/* Featured Destinations Horizontal List */}
        <SectionHeader
          title="Featured Destinations"
          actionLabel="See all"
          onActionPress={() => {}}
        />
      </View>

      <HorizontalList
        data={FEATURED_DESTINATIONS}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <FeaturedDestinationCard
            title={item.title}
            country={item.country}
            countryFlag={item.flag}
            subtitle={item.subtitle}
            badge={item.badge}
            rating={item.rating}
            isFavorite={Boolean(favorites[item.id])}
            onFavoritePress={() => toggleFavorite(item.id)}
            onPress={() => {}}
          />
        )}
      />

      <View style={styles.content}>
        <Divider spacingSize="xl" />

        {/* Country Cards */}
        <SectionHeader title="Country Cards" />
        <View style={styles.stackMd}>
          <CountryCard
            name="Japan"
            flag="🇯🇵"
            region="East Asia"
            description="Ancient shrines, serene gardens, bullet trains and world-renowned cuisine."
            metadata="42 destinations"
            isFavorite={Boolean(favorites.japan)}
            onFavoritePress={() => toggleFavorite('japan')}
            onPress={() => {}}
          />
          <CountryCard
            name="Sri Lanka"
            flag="🇱🇰"
            region="South Asia"
            description="Golden beaches, emerald highlands and centuries-old heritage sites."
            metadata="28 destinations"
            isFavorite={Boolean(favorites.srilanka)}
            onFavoritePress={() => toggleFavorite('srilanka')}
            onPress={() => {}}
          />
        </View>

        <Divider spacingSize="xl" />

        {/* Destination Card */}
        <SectionHeader title="Destination Card" />
        <DestinationCard
          title="Santorini"
          country="Greece"
          countryFlag="🇬🇷"
          tag="Coastal"
          rating={4.9}
          description="Whitewashed cliffside architecture overlooking the Aegean Sea."
          isFavorite={Boolean(favorites.santorini)}
          onFavoritePress={() => toggleFavorite('santorini')}
          onPress={() => {}}
        />

        <Divider spacingSize="xl" />

        {/* Feedback States */}
        <SectionHeader title="Feedback States" />
        <View style={styles.stackMd}>
          <AppCard>
            <LoadingIndicator message="Discovering nearby destinations..." />
          </AppCard>
          <AppCard>
            <ErrorState
              title="Connection interrupted"
              message="We could not reach the travel guide right now."
              onRetry={() => {}}
            />
          </AppCard>
          <AppCard>
            <EmptyState
              icon="bookmark"
              title="No saved places yet"
              description="Tap the heart icon on any country or destination to build your bucket list."
              actionLabel="Start Exploring"
              onActionPress={() => {}}
            />
          </AppCard>
        </View>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  sectionGap: {
    marginBottom: spacing.xl,
  },
  swatchGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  swatchCard: {
    width: '23%',
    minWidth: 74,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
  },
  swatchPreview: {
    height: 36,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    marginBottom: spacing.xs,
  },
  spacingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  spacingLabel: {
    width: 88,
  },
  spacingBar: {
    height: 10,
    borderRadius: radius.full,
    backgroundColor: colors.secondary,
  },
  stackSm: {
    gap: spacing.sm,
  },
  stackMd: {
    gap: spacing.md,
  },
  inlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
