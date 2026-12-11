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
  Divider,
  ScreenContainer,
} from '@/components';
import { layout, spacing } from '@/theme';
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
 * maintain identical padding, brand header proportions, typography hierarchy,
 * form rhythm, keyboard dismissal, and bottom navigation styling.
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
          <View style={styles.headerRow}>
            <View style={styles.headerSideSlot}>
              {showBackButton && onBackPress ? (
                <BackButton
                  onPress={onBackPress}
                  accessibilityLabel="Back to Sign In"
                  style={styles.backButton}
                />
              ) : null}
            </View>
            <View style={styles.headerCenterSlot}>
              <AuthBrandHeader />
            </View>
            <View style={styles.headerSideSlot} />
          </View>

          <View style={styles.welcome}>
            <AppText variant="display" accessibilityRole="header">
              {title}
            </AppText>
            <BodyText style={styles.description}>{description}</BodyText>
          </View>

          <View style={styles.form}>{children}</View>

          <View style={styles.spacer} />

          <View style={styles.footer}>
            <Divider spacingSize="lg" />
            <View style={styles.footerRow}>
              <BodyText small>{footerPrompt} </BodyText>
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
    paddingTop: spacing.lg,
    paddingHorizontal: spacing.xl,
  },
  inner: {
    flexGrow: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerSideSlot: {
    width: layout.minTouchTarget,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  headerCenterSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButton: {
    marginLeft: -spacing.sm,
  },
  welcome: {
    marginTop: spacing.xl,
  },
  description: {
    marginTop: spacing.sm,
  },
  form: {
    marginTop: spacing.xl,
    gap: spacing.lg,
  },
  spacer: {
    flexGrow: 1,
    minHeight: spacing.xl,
  },
  footer: {
    paddingBottom: spacing.sm,
  },
  footerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
