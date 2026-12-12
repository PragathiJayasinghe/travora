import {
  formatArea,
  formatCurrencies,
  formatLanguages,
  formatPopulation,
  formatTimezones,
} from '@/features/countries/utils/countryFormatters';

describe('countryFormatters', () => {
  it('formats population numbers with commas and handles invalid values', () => {
    expect(formatPopulation(125836021)).toBe('125,836,021');
    expect(formatPopulation(0)).toBe('0');
    expect(formatPopulation(-1)).toBe('Not available');
  });

  it('formats single, multiple, and empty time zones gracefully', () => {
    expect(formatTimezones(['UTC+09:00'])).toBe('UTC+09:00');
    expect(formatTimezones(['UTC-01:00', 'UTC', 'UTC+01:00'])).toBe(
      'UTC-01:00 (+2 more)',
    );
    expect(formatTimezones([])).toBe('Not available');
  });

  it('formats languages and currencies cleanly', () => {
    expect(formatLanguages(['English', 'French'])).toBe('English, French');
    expect(formatLanguages([])).toBe('Not available');

    expect(
      formatCurrencies([{ code: 'JPY', name: 'Japanese yen', symbol: '¥' }]),
    ).toBe('Japanese yen (JPY · ¥)');
    expect(
      formatCurrencies([
        { code: 'CHF', name: 'Swiss franc', symbol: 'Fr.' },
        { code: 'EUR', name: 'Euro' },
      ]),
    ).toBe('Swiss franc (CHF · Fr.), Euro (EUR)');
    expect(formatCurrencies([])).toBe('Not available');
  });

  it('formats land area in metric (km²) and imperial (mi²) units', () => {
    expect(formatArea(377930, 'metric')).toBe('377,930 km²');
    expect(formatArea(377930, 'imperial')).toBe('145,920 mi²');
    expect(formatArea(null, 'metric')).toBe('Not available');
  });
});
