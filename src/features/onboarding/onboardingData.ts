import { ComponentProps } from 'react';
import { ImageSourcePropType } from 'react-native';
import { Feather } from '@expo/vector-icons';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

export interface OnboardingHighlight {
  icon: FeatherIconName;
  label: string;
}

export interface OnboardingSlideItem {
  id: string;
  title: string;
  description: string;
  image: ImageSourcePropType;
  showBrandLogo?: boolean;
  eyebrow?: string;
  highlights: readonly OnboardingHighlight[];
}

export const TRAVORA_LOGO: ImageSourcePropType = require('../../../assets/images/travora-logo.png');

export const ONBOARDING_SLIDES: readonly OnboardingSlideItem[] = [
  {
    id: 'discover-the-world',
    title: 'Discover the World',
    description:
      'Explore amazing countries, discover beautiful destinations and find inspiration for your next adventure.',
    image: require('../../../assets/images/onboarding-discover.jpg'),
    showBrandLogo: true,
    highlights: [
      { icon: 'compass', label: 'Curated Places' },
      { icon: 'sun', label: 'Fresh Inspiration' },
    ],
  },
  {
    id: 'explore-every-country',
    title: 'Explore Every Country',
    description:
      'Discover countries around the globe and learn about their capitals, cultures, languages and unique destinations.',
    image: require('../../../assets/images/onboarding-countries.jpg'),
    eyebrow: 'GLOBAL DISCOVERY',
    highlights: [
      { icon: 'globe', label: 'Capitals & Culture' },
      { icon: 'map-pin', label: 'Local Gems' },
    ],
  },
  {
    id: 'personal-travel-journal',
    title: 'Your Journey, Your Memories',
    description:
      'Save your favourite countries, capture special moments and keep your personal travel notes and photos in one place.',
    image: require('../../../assets/images/onboarding-journal.jpg'),
    eyebrow: 'PERSONAL JOURNAL',
    highlights: [
      { icon: 'heart', label: 'Saved Places' },
      { icon: 'book-open', label: 'Notes & Photos' },
    ],
  },
];
