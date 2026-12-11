import { CountryCurrency } from '../types/country.types';

export function formatPopulation(population: number): string {
  if (!Number.isFinite(population) || population < 0) {
    return 'Not available';
  }
  return population.toLocaleString('en-US');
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
