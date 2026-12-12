import React from 'react';
import { StyleSheet, View } from 'react-native';
import { spacing } from '@/theme';
import { AppTextInput, AppTextInputProps } from '../common/AppTextInput';
import { CaptionText } from '../common/AppText';

export interface MultilineInputProps extends Omit<AppTextInputProps, 'multiline'> {
  minHeight?: number;
  showCharCount?: boolean;
}

export const MultilineInput: React.FC<MultilineInputProps> = ({
  minHeight = 120,
  numberOfLines = 4,
  maxLength,
  showCharCount = false,
  value = '',
  inputWrapperStyle,
  style,
  ...rest
}) => {
  return (
    <View style={styles.wrapper}>
      <AppTextInput
        multiline
        numberOfLines={numberOfLines}
        maxLength={maxLength}
        value={value}
        textAlignVertical="top"
        inputWrapperStyle={[
          styles.inputWrapper,
          { minHeight },
          inputWrapperStyle,
        ]}
        style={[styles.input, { minHeight: minHeight - spacing.lg }, style]}
        {...rest}
      />
      {showCharCount && maxLength ? (
        <CaptionText color="textSecondary" align="right" style={styles.counter}>
          {value.length}/{maxLength}
        </CaptionText>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  inputWrapper: {
    alignItems: 'flex-start',
    paddingVertical: spacing.xs,
  },
  input: {
    paddingTop: spacing.xs,
  },
  counter: {
    marginTop: spacing.xs,
  },
});
