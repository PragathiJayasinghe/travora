import { VisitingPlace } from '../types';

/**
 * Curated highlights for Travora's featured destinations so they render
 * instantaneously (including offline) with guaranteed descriptions and imagery.
 * All other countries are fetched dynamically via the keyless Wikipedia API.
 */
export const CURATED_PLACES_BY_COUNTRY: Record<string, VisitingPlace[]> = {
  LKA: [
    {
      id: 'LKA-sigiriya',
      countryCode: 'LKA',
      countryName: 'Sri Lanka',
      name: 'Sigiriya Rock Fortress',
      description:
        'Ancient 5th-century rock citadel rising above lush jungle, famed for its frescoes, water gardens, and panoramic summit views.',
      imageUrl:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Beauty_of_Sigiriya_by_Binuka.jpg/640px-Beauty_of_Sigiriya_by_Binuka.jpg',
      fallbackCountryImageCode: 'LKA',
    },
    {
      id: 'LKA-ella-nine-arch',
      countryCode: 'LKA',
      countryName: 'Sri Lanka',
      name: 'Nine Arches Bridge, Ella',
      description:
        'Iconic colonial-era stone railway viaduct nestled among emerald tea plantations and misty hill-country peaks.',
      imageUrl:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bd/Nine_Arches_Bridge%2C_Ella.jpg/640px-Nine_Arches_Bridge%2C_Ella.jpg',
      fallbackCountryImageCode: 'LKA',
    },
    {
      id: 'LKA-galle-fort',
      countryCode: 'LKA',
      countryName: 'Sri Lanka',
      name: 'Galle Dutch Fort',
      description:
        'UNESCO-listed 16th-century coastal fortress with cobblestone lanes, boutique cafes, ocean ramparts, and a historic lighthouse.',
      imageUrl:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Galle_Fort.jpg/640px-Galle_Fort.jpg',
      fallbackCountryImageCode: 'LKA',
    },
    {
      id: 'LKA-colombo-lotus',
      countryCode: 'LKA',
      countryName: 'Sri Lanka',
      name: 'Colombo Lotus Tower & Beira Lake',
      description:
        'South Asia’s tallest self-supported tower illuminating Colombo’s waterfront skyline with 360-degree observation views.',
      fallbackCountryImageCode: 'LKA',
    },
  ],
  JPN: [
    {
      id: 'JPN-mount-fuji',
      countryCode: 'JPN',
      countryName: 'Japan',
      name: 'Mount Fuji & Lake Kawaguchi',
      description:
        'Japan’s iconic snow-capped volcanic peak framed by tranquil lakes, hot springs, and seasonal cherry blossoms.',
      fallbackCountryImageCode: 'JPN',
    },
    {
      id: 'JPN-fushimi-inari',
      countryCode: 'JPN',
      countryName: 'Japan',
      name: 'Fushimi Inari Taisha, Kyoto',
      description:
        'Historic Shinto mountain shrine famous for thousands of vermilion torii gates winding through cedar forests.',
      imageUrl:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Torii_path_with_lantern_at_Fushimi_Inari_Taisha_Shrine%2C_Kyoto%2C_Japan.jpg/640px-Torii_path_with_lantern_at_Fushimi_Inari_Taisha_Shrine%2C_Kyoto%2C_Japan.jpg',
      fallbackCountryImageCode: 'JPN',
    },
    {
      id: 'JPN-shibuya',
      countryCode: 'JPN',
      countryName: 'Japan',
      name: 'Shibuya & Meiji Shrine, Tokyo',
      description:
        'Experience Tokyo’s electrifying scramble crossing alongside the peaceful forested grounds of Meiji Jingu.',
      imageUrl:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d6/Shibuya_Crossing_from_Mag%27s_Park.jpg/640px-Shibuya_Crossing_from_Mag%27s_Park.jpg',
      fallbackCountryImageCode: 'JPN',
    },
  ],
  ISL: [
    {
      id: 'ISL-skogafoss',
      countryCode: 'ISL',
      countryName: 'Iceland',
      name: 'Skógafoss Waterfall',
      description:
        'Thundering 60-metre waterfall on the south coast that frequently casts vivid rainbows through its rising mist.',
      fallbackCountryImageCode: 'ISL',
    },
    {
      id: 'ISL-blue-lagoon',
      countryCode: 'ISL',
      countryName: 'Iceland',
      name: 'Blue Lagoon Geothermal Spa',
      description:
        'Milky-blue mineral-rich geothermal waters surrounded by dramatic black volcanic lava fields on the Reykjanes Peninsula.',
      imageUrl:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Blue_Lagoon%2C_Iceland.jpg/640px-Blue_Lagoon%2C_Iceland.jpg',
      fallbackCountryImageCode: 'ISL',
    },
    {
      id: 'ISL-jokulsarlon',
      countryCode: 'ISL',
      countryName: 'Iceland',
      name: 'Jökulsárlón Glacier Lagoon',
      description:
        'Deep glacial lagoon dotted with drifting icebergs calved from Vatnajökull glacier right beside Diamond Beach.',
      imageUrl:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/J%C3%B6kuls%C3%A1rl%C3%B3n_glacier_lagoon_Iceland.jpg/640px-J%C3%B6kuls%C3%A1rl%C3%B3n_glacier_lagoon_Iceland.jpg',
      fallbackCountryImageCode: 'ISL',
    },
  ],
  ITA: [
    {
      id: 'ITA-amalfi',
      countryCode: 'ITA',
      countryName: 'Italy',
      name: 'Amalfi Coast & Positano',
      description:
        'Cliffside pastel villages, terraced lemon groves, and crystal-clear Tyrrhenian coves along southern Italy’s scenic drive.',
      fallbackCountryImageCode: 'ITA',
    },
    {
      id: 'ITA-colosseum',
      countryCode: 'ITA',
      countryName: 'Italy',
      name: 'The Colosseum, Rome',
      description:
        'Monumental 1st-century Roman amphitheatre standing at the heart of the Eternal City’s ancient archaeological forum.',
      imageUrl:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/d/de/Colosseo_2020.jpg/640px-Colosseo_2020.jpg',
      fallbackCountryImageCode: 'ITA',
    },
    {
      id: 'ITA-venice',
      countryCode: 'ITA',
      countryName: 'Italy',
      name: 'Grand Canal & St. Mark’s Square, Venice',
      description:
        'Romantic lagoon city of Renaissance palaces, arched bridges, and historic waterways navigated by gondola.',
      imageUrl:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a3/Canal_Grande_Chiesa_della_Salute_e_Dogana_dal_ponte_dell_Accademia.jpg/640px-Canal_Grande_Chiesa_della_Salute_e_Dogana_dal_ponte_dell_Accademia.jpg',
      fallbackCountryImageCode: 'ITA',
    },
  ],
  PRT: [
    {
      id: 'PRT-alfama',
      countryCode: 'PRT',
      countryName: 'Portugal',
      name: 'Alfama & Tram 28, Lisbon',
      description:
        'Lisbon’s oldest hilltop neighbourhood of tiled facades, sunset viewpoints, and vintage yellow trams winding past Fado houses.',
      fallbackCountryImageCode: 'PRT',
    },
    {
      id: 'PRT-sintra',
      countryCode: 'PRT',
      countryName: 'Portugal',
      name: 'Pena Palace, Sintra',
      description:
        'Colourful 19th-century Romanticist castle perched high in the Sintra Mountains surrounded by lush forested gardens.',
      imageUrl:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Palacio_da_Pena_Sintra_Portugal.jpg/640px-Palacio_da_Pena_Sintra_Portugal.jpg',
      fallbackCountryImageCode: 'PRT',
    },
    {
      id: 'PRT-douro',
      countryCode: 'PRT',
      countryName: 'Portugal',
      name: 'Ribeira & Douro River, Porto',
      description:
        'Vibrant riverside quarter linked by the iconic Dom Luís I iron bridge and famed for historic port wine cellars.',
      imageUrl:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Porto_Ribeira.jpg/640px-Porto_Ribeira.jpg',
      fallbackCountryImageCode: 'PRT',
    },
  ],
  MAR: [
    {
      id: 'MAR-chefchaouen',
      countryCode: 'MAR',
      countryName: 'Morocco',
      name: 'Chefchaouen Blue Pearl',
      description:
        'Dreamy Rif Mountain town celebrated for its cobalt-washed alleyways, artisan textile shops, and relaxed atmosphere.',
      fallbackCountryImageCode: 'MAR',
    },
    {
      id: 'MAR-marrakech',
      countryCode: 'MAR',
      countryName: 'Morocco',
      name: 'Jemaa el-Fnaa & Medina, Marrakech',
      description:
        'Lively historic square and labyrinthine souks filled with spices, lanterns, riads, and traditional Moroccan street food.',
      imageUrl:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/8/88/Jemaa_el-Fnaa_at_dusk.jpg/640px-Jemaa_el-Fnaa_at_dusk.jpg',
      fallbackCountryImageCode: 'MAR',
    },
  ],
  NZL: [
    {
      id: 'NZL-milford-sound',
      countryCode: 'NZL',
      countryName: 'New Zealand',
      name: 'Milford Sound, Fiordland',
      description:
        'Dramatic glacially carved fjord towered over by Mitre Peak, cascading waterfalls, and wild fur-seal colonies.',
      fallbackCountryImageCode: 'NZL',
    },
    {
      id: 'NZL-queenstown',
      countryCode: 'NZL',
      countryName: 'New Zealand',
      name: 'Lake Wakatipu & Queenstown',
      description:
        'Alpine adventure capital framed by the Remarkables mountain range, offering scenic trails, cruises, and stargazing.',
      imageUrl:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c9/Queenstown_New_Zealand.jpg/640px-Queenstown_New_Zealand.jpg',
      fallbackCountryImageCode: 'NZL',
    },
  ],
};
