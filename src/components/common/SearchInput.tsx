import React from 'react';
import { StyleSheet } from 'react-native';
import { radius } from '@/theme';
import { AppTextInput, AppTextInputProps } from './AppTextInput';

export interface SearchInputProps
  extends Omit<
    AppTextInputProps,
    'leadingIcon' | 'trailingIcon' | 'onTrailingIconPress' | 'trailingIconLabel'
  > {
  onClear?: () => void;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  value = '',
  onChangeText,
  onClear,
  placeholder = 'Search countries or destinations...',
  returnKeyType = 'search',
  inputWrapperStyle,
  ...rest
}) => {
  const hasValue = value.length > 0;

  const handleClear = () => {
    onChangeText?.('');
    onClear?.();
  };

  return (
    <AppTextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      returnKeyType={returnKeyType}
      leadingIcon="search"
      trailingIcon={hasValue ? 'x' : undefined}
      trailingIconLabel="Clear search"
      onTrailingIconPress={hasValue ? handleClear : undefined}
      inputWrapperStyle={[styles.wrapper, inputWrapperStyle]}
      {...rest}
    />
  );
};

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: radius.full,
  },
});
