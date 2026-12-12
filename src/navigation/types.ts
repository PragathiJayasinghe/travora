import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RegionName } from '@/features/countries/types/country.types';

export type MainTabParamList = {
  Explore: undefined;
  Search: { query?: string; region?: RegionName } | undefined;
  Favourites: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Onboarding: undefined;
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  CountryDetails: { cca3: string };
  AllJournals: undefined;
  EditProfile: undefined;
  TravelJournal: {
    cca3: string;
    editEntryId?: string;
    recoveredPhotoUri?: string;
    openComposer?: boolean;
  };
};

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type MainTabScreenProps<T extends keyof MainTabParamList> =
  CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, T>,
    NativeStackScreenProps<RootStackParamList>
  >;
