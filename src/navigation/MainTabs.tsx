import React, { ComponentProps } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FavouritesPlaceholderScreen } from '@/features/countries/screens/FavouritesPlaceholderScreen';
import { HomeScreen } from '@/features/countries/screens/HomeScreen';
import { ProfilePlaceholderScreen } from '@/features/countries/screens/ProfilePlaceholderScreen';
import { SearchPlaceholderScreen } from '@/features/countries/screens/SearchPlaceholderScreen';
import { colors, fontFamilies, spacing } from '@/theme';
import type { MainTabParamList } from './types';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

const Tab = createBottomTabNavigator<MainTabParamList>();

const TAB_ICONS: Record<keyof MainTabParamList, FeatherIconName> = {
  Explore: 'compass',
  Search: 'search',
  Favourites: 'heart',
  Profile: 'user',
};

const renderTabIcon =
  (routeName: keyof MainTabParamList) =>
  ({ color, size }: { color: string; size: number }) => (
    <Feather name={TAB_ICONS[routeName]} size={size} color={color} />
  );

export const MainTabs: React.FC = () => {
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, spacing.sm);

  return (
    <Tab.Navigator
      initialRouteName="Explore"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: renderTabIcon(route.name),
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarLabelStyle: {
          fontFamily: fontFamilies.medium,
          fontSize: 12,
        },
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          paddingTop: spacing.xs + 2,
          paddingBottom: bottomPadding,
          height: 58 + bottomPadding,
        },
        tabBarItemStyle: {
          minHeight: 48,
        },
      })}
    >
      <Tab.Screen
        name="Explore"
        component={HomeScreen}
        options={{ tabBarButtonTestID: 'tab-explore' }}
      />
      <Tab.Screen
        name="Search"
        component={SearchPlaceholderScreen}
        options={{ tabBarButtonTestID: 'tab-search' }}
      />
      <Tab.Screen
        name="Favourites"
        component={FavouritesPlaceholderScreen}
        options={{ tabBarButtonTestID: 'tab-favourites' }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfilePlaceholderScreen}
        options={{ tabBarButtonTestID: 'tab-profile' }}
      />
    </Tab.Navigator>
  );
};
