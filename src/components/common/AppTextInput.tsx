import React, { ComponentProps, useState } from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  TextInput,
  TextInputInstance,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import {
  colors,
  fontFamilies,
  layout,
  radius,
  spacing,
  typography,
} from '@/theme';
import { AppText, CaptionText } from './AppText';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

export interface AppTextInputProps extends TextInputProps {
  /** Forwarded to the underlying TextInput (React 19 ref-as-prop), e.g. to move focus between fields. */
  ref?: React.Ref<TextInputInstance>;
  label?: string;
  /** Optional element rendered on the right side of the label row (e.g. a "Forgot password?" link). */
  labelAccessory?: React.ReactNode;
  helperText?: string;
  error?: string;
  leadingIcon?: FeatherIconName;
  trailingIcon?: FeatherIconName;
  onTrailingIconPress?: () => void;
  trailingIconLabel?: string;
  trailingAccessory?: React.ReactNode;
  disabled?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
  inputWrapperStyle?: StyleProp<ViewStyle>;
}

export const AppTextInput: React.FC<AppTextInputProps> = ({
  label,
  labelAccessory,
  helperText,
  error,
  leadingIcon,
  trailingIcon,
  onTrailingIconPress,
  trailingIconLabel,
  trailingAccessory,
  disabled = false,
  editable = true,
  containerStyle,
  inputWrapperStyle,
  style,
  onFocus,
  onBlur,
  ...rest
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const isEditable = !disabled && editable;
  const hasError = Boolean(error);

  const borderColor = hasError
    ? colors.error
    : isFocused
      ? colors.borderFocused
      : colors.border;

  const iconTint = hasError
    ? colors.error
    : isFocused
      ? colors.primary
      : colors.textSecondary;

  return (
    <View style={[styles.container, containerStyle]}>
      {label || labelAccessory ? (
        <View style={styles.labelRow}>
          {label ? (
            <AppText variant="bodySmall" color="textPrimary" style={styles.label}>
              {label}
            </AppText>
          ) : (
            <View />
          )}
          {labelAccessory}
        </View>
      ) : null}

      <View
        style={[
          styles.inputWrapper,
          {
            borderColor,
            backgroundColor: isEditable ? colors.surface : colors.surfaceSubtle,
          },
          inputWrapperStyle,
        ]}
      >
        {leadingIcon ? (
          <Feather
            name={leadingIcon}
            size={layout.iconMd}
            color={iconTint}
            style={styles.leadingIcon}
          />
        ) : null}

        <TextInput
          editable={isEditable}
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.primary}
          accessibilityLabel={rest.accessibilityLabel ?? label ?? rest.placeholder}
          accessibilityState={{ disabled: !isEditable }}
          onFocus={(e) => {
            setIsFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            onBlur?.(e);
          }}
          style={[
            styles.input,
            !isEditable ? styles.inputDisabled : undefined,
            style,
          ]}
          {...rest}
        />

        {trailingAccessory}

        {!trailingAccessory && trailingIcon ? (
          onTrailingIconPress ? (
            <Pressable
              onPress={onTrailingIconPress}
              disabled={!isEditable}
              accessibilityRole="button"
              accessibilityLabel={trailingIconLabel ?? trailingIcon}
              hitSlop={8}
              style={styles.trailingButton}
            >
              <Feather
                name={trailingIcon}
                size={layout.iconMd}
                color={colors.textSecondary}
              />
            </Pressable>
          ) : (
            <Feather
              name={trailingIcon}
              size={layout.iconMd}
              color={iconTint}
              style={styles.trailingIcon}
            />
          )
        ) : null}
      </View>

      {hasError ? (
        <View style={styles.feedbackRow} accessibilityRole="alert">
          <Feather
            name="alert-circle"
            size={14}
            color={colors.error}
            style={styles.errorIcon}
          />
          <CaptionText color="error" style={styles.feedbackText}>
            {error}
          </CaptionText>
        </View>
      ) : helperText ? (
        <CaptionText color="textSecondary" style={styles.helperText}>
          {helperText}
        </CaptionText>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs + 2,
  },
  label: {
    flexShrink: 1,
    fontFamily: fontFamilies.medium,
  },
  inputWrapper: {
    minHeight: layout.inputHeight,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.25,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  leadingIcon: {
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.textPrimary,
    paddingVertical: spacing.sm,
    includeFontPadding: false,
  },
  inputDisabled: {
    color: colors.disabledText,
  },
  trailingIcon: {
    marginLeft: spacing.sm,
  },
  trailingButton: {
    minWidth: 36,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -spacing.xs,
  },
  feedbackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  errorIcon: {
    marginRight: spacing.xs,
  },
  feedbackText: {
    flex: 1,
  },
  helperText: {
    marginTop: spacing.xs,
  },
});
