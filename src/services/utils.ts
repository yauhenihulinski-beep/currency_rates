import type { ConversionState } from '../types';

const CONVERSION_STATE_KEY = 'currency_converter_state';

export function saveConversionState(state: ConversionState): void {
  try {
    localStorage.setItem(CONVERSION_STATE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn('Failed to save conversion state:', error);
  }
}

export function loadConversionState(): ConversionState | null {
  try {
    const saved = localStorage.getItem(CONVERSION_STATE_KEY);
    if (!saved) return null;
    
    return JSON.parse(saved) as ConversionState;
  } catch (error) {
    console.warn('Failed to load conversion state:', error);
    return null;
  }
}

export function parseAmount(value: string): number {
  const normalized = value.replace(',', '.');
  return parseFloat(normalized) || 0;
}

export function formatAmount(value: number, decimals: number = 2): string {
  return value.toFixed(decimals);
}

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout> | null = null;
  
  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };
    
    if (timeout) {
      clearTimeout(timeout);
    }
    
    timeout = setTimeout(later, wait);
  };
}

export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  
  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}



