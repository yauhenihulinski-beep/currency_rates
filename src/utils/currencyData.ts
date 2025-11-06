import currenciesData from '../../currencies.json';

interface CurrencyData {
  name: string;
  symbol: string;
  symbolNative: string;
  code: string;
  namePlural: string;
  [key: string]: any;
}

const currencyMap = new Map<string, CurrencyData>();
currenciesData.forEach((currency: CurrencyData) => {
  currencyMap.set(currency.code, currency);
});

export function getCurrencyName(code: string): string {
  const currency = currencyMap.get(code);
  return currency?.name || code;
}

export function getCurrencySymbol(code: string): string {
  const currency = currencyMap.get(code);
  return currency?.symbolNative || currency?.symbol || code;
}

export function getCurrencyData(code: string): CurrencyData | undefined {
  return currencyMap.get(code);
}

