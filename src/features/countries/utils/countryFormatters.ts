import { CountryCurrency } from '../types/country.types';

export function formatPopulation(population: number): string {
  if (!Number.isFinite(population) || population < 0) {
    return 'Not available';
  }
  return population.toLocaleString('en-US');
}

const SQ_KM_TO_SQ_MI = 0.386102;

export function formatArea(
  areaKm2: number | null | undefined,
  unit: 'metric' | 'imperial' = 'metric',
): string {
  if (typeof areaKm2 !== 'number' || !Number.isFinite(areaKm2) || areaKm2 < 0) {
    return 'Not available';
  }
  if (unit === 'imperial') {
    const sqMiles = Math.round(areaKm2 * SQ_KM_TO_SQ_MI);
    return `${sqMiles.toLocaleString('en-US')} mi²`;
  }
  return `${Math.round(areaKm2).toLocaleString('en-US')} km²`;
}

export function formatTimezones(timezones: readonly string[]): string {
  if (timezones.length === 0) {
    return 'Not available';
  }
  if (timezones.length === 1) {
    return timezones[0];
  }
  return `${timezones[0]} (+${timezones.length - 1} more)`;
}

export function formatLanguages(languages: readonly string[]): string {
  if (languages.length === 0) {
    return 'Not available';
  }
  return languages.join(', ');
}

export function formatCurrencies(currencies: readonly CountryCurrency[]): string {
  if (currencies.length === 0) {
    return 'Not available';
  }
  return currencies
    .map((currency) => {
      const detail = currency.symbol
        ? `${currency.code} · ${currency.symbol}`
        : currency.code;
      return `${currency.name} (${detail})`;
    })
    .join(', ');
}
