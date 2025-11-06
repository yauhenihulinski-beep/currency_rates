import type { ExchangeRatesResponse, CachedRates } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'https://api.vatcomply.com/rates';
const CACHE_KEY = 'currency_converter_cache';

export async function fetchExchangeRates(): Promise<ExchangeRatesResponse> {
  const response = await fetch(API_URL);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch exchange rates: ${response.statusText}`);
  }
  
  return response.json();
}

export function cacheExchangeRates(data: ExchangeRatesResponse): void {
  const cached: CachedRates = {
    ...data,
    timestamp: Date.now(),
  };
  
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cached));
  } catch (error) {
    console.warn('Failed to cache exchange rates:', error);
  }
}

export function getCachedRates(): CachedRates | null {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;
    
    const parsed: CachedRates = JSON.parse(cached);
    return parsed;
  } catch (error) {
    console.warn('Failed to retrieve cached rates:', error);
    return null;
  }
}

export function isCacheValid(cached: CachedRates, cacheDurationMs: number): boolean {
  const now = Date.now();
  return (now - cached.timestamp) < cacheDurationMs;
}

export async function getExchangeRates(
  cacheDurationMs: number = 5 * 60 * 1000
): Promise<{ data: ExchangeRatesResponse; fromCache: boolean; timestamp?: number }> {
  if (cacheDurationMs === 0) {
    try {
      const data = await fetchExchangeRates();
      cacheExchangeRates(data);
      return {
        data,
        fromCache: false,
        timestamp: Date.now(),
      };
    } catch (error) {
      const cached = getCachedRates();
      if (cached) {
        console.warn('Force refresh failed, using cached data:', error);
        return {
          data: {
            date: cached.date,
            base: cached.base,
            rates: cached.rates,
          },
          fromCache: true,
          timestamp: cached.timestamp,
        };
      }
      throw error;
    }
  }

  const cached = getCachedRates();
  
  if (cached && isCacheValid(cached, cacheDurationMs)) {
    return {
      data: {
        date: cached.date,
        base: cached.base,
        rates: cached.rates,
      },
      fromCache: true,
      timestamp: cached.timestamp,
    };
  }
  
  try {
    const data = await fetchExchangeRates();
    cacheExchangeRates(data);
    return {
      data,
      fromCache: false,
      timestamp: Date.now(),
    };
  } catch (error) {
    if (cached) {
      console.warn('API failed, using expired cache:', error);
      return {
        data: {
          date: cached.date,
          base: cached.base,
          rates: cached.rates,
        },
        fromCache: true,
        timestamp: cached.timestamp,
      };
    }
    
    throw error;
  }
}

export function calculateConversionRate(
  fromCurrency: string,
  toCurrency: string,
  baseCurrency: string,
  rates: Record<string, number>
): number {
  if (fromCurrency === toCurrency) {
    return 1;
  }
  
  if (fromCurrency === baseCurrency) {
    return rates[toCurrency] || 1;
  }
  
  if (toCurrency === baseCurrency) {
    return 1 / (rates[fromCurrency] || 1);
  }
  
  const rateFromBase = rates[fromCurrency];
  const rateToBase = rates[toCurrency];
  
  if (!rateFromBase || !rateToBase) {
    throw new Error(`Invalid currency codes: ${fromCurrency} or ${toCurrency}`);
  }
  
  return rateToBase / rateFromBase;
}

export function convertCurrency(
  amount: number,
  fromCurrency: string,
  toCurrency: string,
  baseCurrency: string,
  rates: Record<string, number>
): number {
  const rate = calculateConversionRate(fromCurrency, toCurrency, baseCurrency, rates);
  return amount * rate;
}

