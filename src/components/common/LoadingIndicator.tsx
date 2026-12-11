import React from 'react';
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { colors, ColorToken, spacing } from '@/theme';
import { BodyText } from './AppText';

export interface LoadingIndicatorProps {
  size?: 'small' | 'large';
  color?: ColorToken;
  message?: string;
  fullScreen?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({
  size = 'large',
  color = 'primary',
  message,
  fullScreen = false,
  style,
}) => {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={message ?? 'Loading'}
      style={[
        styles.container,
        fullScreen ? styles.fullScreen : undefined,
        style,
      ]}
    >
      <ActivityIndicator size={size} color={colors[color]} />
      {message ? (
        <BodyText small align="center" style={styles.message}>
          {message}
        </BodyText>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  fullScreen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  message: {
    marginTop: spacing.md,
  },
});
