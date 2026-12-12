import React, { useMemo } from 'react';
import {
  FlatList,
  FlatListProps,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { layout, spacing, SpacingToken } from '@/theme';

export interface HorizontalListProps<T>
  extends Omit<
    FlatListProps<T>,
    'horizontal' | 'showsHorizontalScrollIndicator' | 'ItemSeparatorComponent'
  > {
  itemGap?: SpacingToken;
  horizontalPadding?: number;
  containerStyle?: StyleProp<ViewStyle>;
}

const createGapSeparator = (gap: number): React.FC => {
  const GapSeparator: React.FC = () => <View style={{ width: gap }} />;
  return GapSeparator;
};

export function HorizontalList<T>({
  itemGap = 'md',
  horizontalPadding = layout.screenPaddingHorizontal,
  containerStyle,
  contentContainerStyle,
  ...rest
}: HorizontalListProps<T>): React.ReactElement {
  const gap = spacing[itemGap];
  const ItemSeparator = useMemo(() => createGapSeparator(gap), [gap]);

  return (
    <View style={containerStyle}>
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        ItemSeparatorComponent={ItemSeparator}
        contentContainerStyle={[
          styles.contentContainer,
          { paddingHorizontal: horizontalPadding },
          contentContainerStyle,
        ]}
        {...rest}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  contentContainer: {
    alignItems: 'stretch',
  },
});
