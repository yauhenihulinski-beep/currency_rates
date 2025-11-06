export interface ExchangeRatesResponse {
  date: string;
  base: string;
  rates: Record<string, number>;
}

export interface CachedRates {
  date: string;
  base: string;
  rates: Record<string, number>;
  timestamp: number;
}

export interface Currency {
  code: string;
  name: string;
  symbol?: string;
}

export interface ConversionState {
  fromCurrency: string;
  toCurrency: string;
  amount: string;
}

export type NetworkStatus = 'online' | 'offline';

export const CACHE_DURATION_MS = Number(import.meta.env.VITE_CACHE_DURATION_MS) || 5 * 60 * 1000;



