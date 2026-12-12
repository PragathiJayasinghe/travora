import React from 'react';
import { StyleSheet, Text, TextProps, TextStyle } from 'react-native';
import {
  ColorToken,
  typography,
  TypographyVariant,
  useAppTheme,
} from '@/theme';

export interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: ColorToken;
  align?: TextStyle['textAlign'];
  children: React.ReactNode;
}

export const AppText: React.FC<AppTextProps> = ({
  variant = 'body',
  color = 'textPrimary',
  align,
  style,
  children,
  ...rest
}) => {
  const { colors } = useAppTheme();
  return (
    <Text
      style={[
        styles.base,
        typography[variant],
        { color: colors[color] },
        align ? { textAlign: align } : undefined,
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
};

export type PresetTextProps = Omit<AppTextProps, 'variant'>;

export const ScreenTitle: React.FC<PresetTextProps> = ({
  accessibilityRole = 'header',
  ...props
}) => (
  <AppText
    variant="h1"
    color="textPrimary"
    accessibilityRole={accessibilityRole}
    {...props}
  />
);

export const SectionTitle: React.FC<PresetTextProps> = ({
  accessibilityRole = 'header',
  ...props
}) => (
  <AppText
    variant="h3"
    color="textPrimary"
    accessibilityRole={accessibilityRole}
    {...props}
  />
);

export const BodyText: React.FC<PresetTextProps & { small?: boolean }> = ({
  small = false,
  ...props
}) => (
  <AppText
    variant={small ? 'bodySmall' : 'body'}
    color="textSecondary"
    {...props}
  />
);

export const CaptionText: React.FC<PresetTextProps> = (props) => (
  <AppText variant="caption" color="textSecondary" {...props} />
);

const styles = StyleSheet.create({
  base: {
    includeFontPadding: false,
  },
});
