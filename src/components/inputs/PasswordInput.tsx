import React, { useState } from 'react';
import { AppTextInput, AppTextInputProps } from '../common/AppTextInput';

export type PasswordInputProps = Omit<
  AppTextInputProps,
  'secureTextEntry' | 'trailingIcon' | 'onTrailingIconPress' | 'trailingIconLabel'
>;

export const PasswordInput: React.FC<PasswordInputProps> = ({
  autoCapitalize = 'none',
  autoCorrect = false,
  leadingIcon = 'lock',
  placeholder = 'Enter password',
  ...rest
}) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <AppTextInput
      leadingIcon={leadingIcon}
      placeholder={placeholder}
      autoCapitalize={autoCapitalize}
      autoCorrect={autoCorrect}
      secureTextEntry={!isVisible}
      trailingIcon={isVisible ? 'eye-off' : 'eye'}
      trailingIconLabel={isVisible ? 'Hide password' : 'Show password'}
      onTrailingIconPress={() => setIsVisible((prev) => !prev)}
      {...rest}
    />
  );
};
