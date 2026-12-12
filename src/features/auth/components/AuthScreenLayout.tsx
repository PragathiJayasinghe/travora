import React from 'react';
import {
  Keyboard,
  StyleSheet,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import {
  AppText,
  BackButton,
  BodyText,
  ScreenContainer,
} from '@/components';
import { layout, radius, shadows, spacing, useAppTheme } from '@/theme';
import { AuthBrandHeader } from './AuthBrandHeader';
import { InlineLink } from './InlineLink';

export interface AuthScreenLayoutProps {
  title: string;
  description: string;
  showBackButton?: boolean;
  onBackPress?: () => void;
  footerPrompt: string;
  footerActionLabel: string;
  onFooterActionPress: () => void;
  footerDisabled?: boolean;
  footerActionTestID?: string;
  testID?: string;
  children: React.ReactNode;
}

/**
 * Shared layout scaffold for Login and Registration screens so both screens
 * maintain identical padding, centered brand & welcome hierarchy, framed form
 * card, keyboard dismissal, and bottom navigation styling.
 */
export const AuthScreenLayout: React.FC<AuthScreenLayoutProps> = ({
  title,
  description,
  showBackButton = false,
  onBackPress,
  footerPrompt,
  footerActionLabel,
  onFooterActionPress,
  footerDisabled = false,
  footerActionTestID,
  testID,
  children,
}) => {
  const { colors } = useAppTheme();

  return (
    <ScreenContainer
      scrollable
      keyboardAvoiding
      edges={['top', 'bottom', 'left', 'right']}
      contentContainerStyle={styles.content}
      testID={testID}
    >
      <TouchableWithoutFeedback
        onPress={Keyboard.dismiss}
        accessible={false}
      >
        <View style={styles.inner}>
          {showBackButton && onBackPress ? (
            <View style={styles.topBar}>
              <BackButton
                onPress={onBackPress}
                accessibilityLabel="Back to Sign In"
                style={styles.backButton}
              />
            </View>
          ) : null}

          <View
            style={[
              styles.mainBody,
              !showBackButton && styles.mainBodyCentered,
            ]}
          >
            <View style={styles.hero}>
              <AuthBrandHeader />
              <AppText
                variant="h1"
                align="center"
                accessibilityRole="header"
                style={styles.title}
              >
                {title}
              </AppText>
              <BodyText
                small
                align="center"
                color="textSecondary"
                style={styles.description}
              >
                {description}
              </BodyText>
            </View>

            <View
              style={[
                styles.formCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              {children}
            </View>

            <View style={styles.footerRow}>
              <BodyText small color="textSecondary">
                {footerPrompt}
              </BodyText>
              <InlineLink
                label={footerActionLabel}
                onPress={onFooterActionPress}
                disabled={footerDisabled}
                testID={footerActionTestID}
              />
            </View>
          </View>
        </View>
      </TouchableWithoutFeedback>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  inner: {
    flexGrow: 1,
  },
  topBar: {
    height: layout.minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  backButton: {
    marginLeft: -spacing.sm,
  },
  mainBody: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
  },
  mainBodyCentered: {
    justifyContent: 'center',
    paddingVertical: spacing.lg,
  },
  hero: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  title: {
    marginTop: spacing.lg,
  },
  description: {
    marginTop: spacing.xs + 2,
    maxWidth: 320,
    lineHeight: 20,
  },
  formCard: {
    borderWidth: 1,
    borderRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
    gap: spacing.lg,
    ...shadows.sm,
  },
  footerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    marginTop: spacing.xl,
  },
});
