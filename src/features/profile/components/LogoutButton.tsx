import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppText } from '@/components';
import { layout, radius, shadows, spacing, useAppTheme } from '@/theme';

export interface LogoutButtonProps {
  onPress: () => void;
  disabled?: boolean;
  testID?: string;
}

export const LogoutButton: React.FC<LogoutButtonProps> = ({
  onPress,
  disabled = false,
  testID = 'profile-logout-button',
}) => {
  const { colors } = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel="Log Out"
      accessibilityState={{ disabled }}
      testID={testID}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: pressed ? colors.errorSoft : colors.surface,
          borderColor: pressed ? colors.errorBorder : colors.border,
        },
        disabled ? styles.disabled : undefined,
      ]}
    >
      <View style={styles.content}>
        <Feather
          name="log-out"
          size={18}
          color={colors.error}
          style={styles.icon}
        />
        <AppText variant="button" color="error">
          Log Out
        </AppText>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    width: '100%',
    minHeight: layout.minTouchTarget + 4,
    borderWidth: 1,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginRight: spacing.sm,
  },
  disabled: {
    opacity: 0.5,
  },
});
