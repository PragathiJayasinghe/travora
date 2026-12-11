import React from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import { IconButton, IconButtonVariant } from '../common/IconButton';

export interface BackButtonProps {
  onPress: () => void;
  variant?: IconButtonVariant;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export const BackButton: React.FC<BackButtonProps> = ({
  onPress,
  variant = 'surface',
  accessibilityLabel = 'Go back',
  style,
}) => {
  return (
    <IconButton
      icon="arrow-left"
      variant={variant}
      size="sm"
      onPress={onPress}
      accessibilityLabel={accessibilityLabel}
      style={style}
    />
  );
};
