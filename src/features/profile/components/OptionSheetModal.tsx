import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppText, CaptionText, Divider } from '@/components';
import { layout, radius, shadows, spacing, useAppTheme } from '@/theme';

export interface SheetOption<T extends string> {
  value: T;
  label: string;
  description?: string;
}

export interface OptionSheetModalProps<T extends string> {
  visible: boolean;
  title: string;
  subtitle?: string;
  options: readonly SheetOption<T>[];
  selectedValue: T;
  onSelect: (value: T) => void;
  onClose: () => void;
  testID?: string;
}

export function OptionSheetModal<T extends string>({
  visible,
  title,
  subtitle,
  options,
  selectedValue,
  onSelect,
  onClose,
  testID,
}: OptionSheetModalProps<T>): React.ReactElement {
  const { colors } = useAppTheme();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View
        style={[styles.backdrop, { backgroundColor: colors.overlay }]}
        testID={testID}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={`Close ${title}`}
        />

        <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
          <View style={styles.header}>
            <AppText variant="h3" color="textPrimary">
              {title}
            </AppText>
            {subtitle ? (
              <CaptionText color="textSecondary" style={styles.subtitle}>
                {subtitle}
              </CaptionText>
            ) : null}
          </View>

          <Divider />

          {options.map((option, index) => {
            const isSelected = option.value === selectedValue;
            return (
              <React.Fragment key={option.value}>
                <Pressable
                  onPress={() => {
                    onSelect(option.value);
                    onClose();
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  testID={`sheet-option-${option.value}`}
                  style={({ pressed }) => [
                    styles.optionRow,
                    pressed ? styles.pressed : undefined,
                  ]}
                >
                  <View style={styles.optionText}>
                    <AppText
                      variant="body"
                      color={isSelected ? 'primary' : 'textPrimary'}
                      style={isSelected ? styles.selectedLabel : undefined}
                    >
                      {option.label}
                    </AppText>
                    {option.description ? (
                      <CaptionText color="textSecondary">
                        {option.description}
                      </CaptionText>
                    ) : null}
                  </View>
                  {isSelected ? (
                    <Feather name="check" size={20} color={colors.primary} />
                  ) : null}
                </Pressable>
                {index < options.length - 1 ? <Divider /> : null}
              </React.Fragment>
            );
          })}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: spacing.lg,
  },
  sheet: {
    borderRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    ...shadows.lg,
  },
  header: {
    marginBottom: spacing.md,
  },
  subtitle: {
    marginTop: spacing.xs,
  },
  optionRow: {
    minHeight: layout.minTouchTarget + 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  optionText: {
    flex: 1,
    marginRight: spacing.md,
  },
  selectedLabel: {
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.7,
  },
});
