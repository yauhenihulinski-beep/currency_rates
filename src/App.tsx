import { useState, useEffect, useCallback } from 'react';
import { getExchangeRates, convertCurrency, calculateConversionRate } from './services/exchangeRates';
import { loadConversionState, saveConversionState, parseAmount } from './services/utils';
import { useNetworkStatus, useDebounce } from './hooks/useNetworkStatus';
import { CurrencySelector } from './components/CurrencySelector';
import { getCurrencySymbol } from './utils/currencyData';
import type { ExchangeRatesResponse, ConversionState } from './types';
import './App.css';

function App() {
  const [rates, setRates] = useState<ExchangeRatesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fromCurrency, setFromCurrency] = useState('EUR');
  const [toCurrency, setToCurrency] = useState('USD');
  const [amount, setAmount] = useState('');
  const [result, setResult] = useState<number | null>(null);
  const [cacheTimestamp, setCacheTimestamp] = useState<number | null>(null);
  
  const networkStatus = useNetworkStatus();
  const debouncedAmount = useDebounce(amount, 250);

  useEffect(() => {
    const saved = loadConversionState();
    if (saved) {
      setFromCurrency(saved.fromCurrency);
      setToCurrency(saved.toCurrency);
      setAmount(saved.amount);
    }
  }, []);

  useEffect(() => {
    const state: ConversionState = {
      fromCurrency,
      toCurrency,
      amount,
    };
    saveConversionState(state);
  }, [fromCurrency, toCurrency, amount]);

  const fetchRates = useCallback(async (forceRefresh = false) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await getExchangeRates(forceRefresh ? 0 : undefined);
      setRates(response.data);
      setCacheTimestamp(response.timestamp || Date.now());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch exchange rates');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRates(true);
  }, []);

  const handleRefresh = () => {
    fetchRates(true);
  };

  useEffect(() => {
    if (!rates || !debouncedAmount) {
      setResult(null);
      return;
    }

    try {
      const amountValue = parseAmount(debouncedAmount);
      if (amountValue <= 0) {
        setResult(null);
        return;
      }

      const converted = convertCurrency(
        amountValue,
        fromCurrency,
        toCurrency,
        rates.base,
        rates.rates
      );
      
      setResult(converted);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Conversion failed');
      setResult(null);
    }
  }, [debouncedAmount, fromCurrency, toCurrency, rates]);

  const handleSwap = () => {
    const temp = fromCurrency;
    setFromCurrency(toCurrency);
    setToCurrency(temp);
  };

  const conversionRate = rates && debouncedAmount
    ? calculateConversionRate(fromCurrency, toCurrency, rates.base, rates.rates)
    : null;
  const inverseRate = conversionRate ? 1 / conversionRate : null;

  const formatDate = (timestamp: number): string => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: '2-digit',
      day: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  const availableCurrencies = rates ? Object.keys(rates.rates) : [];

  return (
    <div className="app">
      {loading && <div className="loading">Loading exchange rates...</div>}
      {error && <div className="error">{error}</div>}
      
      <main className="app-main">
        <div className="converter-card">
          <div className="header-section">
            <h1>Currency converter</h1>
            <p className="app-subtitle">Get real-time exchange rates</p>
          </div>

          <div className="status-bar">
            <div className={`status-indicator ${networkStatus}`}>
              <span className="status-icon">📶</span>
              <span>{networkStatus === 'online' ? 'Online' : 'Offline'}</span>
            </div>
            
            {cacheTimestamp && (
              <div className="last-updated">
                <span className="clock-icon">🕐</span>
                <span>Last updated: {formatDate(cacheTimestamp)}</span>
              </div>
            )}
            
            <button
              onClick={handleRefresh}
              className="refresh-rates-button"
              disabled={loading}
              aria-label="Refresh rates"
            >
              <span className="refresh-icon">🔄</span>
              <span>Refresh rates</span>
            </button>
          </div>

          <div className="converter-content">
            <div className="converter-input-section">
              <div className="amount-input-group">
                <label htmlFor="amount">Amount</label>
                <input
                  id="amount"
                  type="text"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="amount-input"
                />
              </div>

              <div className="currency-selectors">
                <CurrencySelector
                  label="From"
                  value={fromCurrency}
                  availableCurrencies={availableCurrencies}
                  onChange={setFromCurrency}
                />

                <button onClick={handleSwap} className="swap-button" aria-label="Swap currencies">
                  ⇄
                </button>

                <CurrencySelector
                  label="To"
                  value={toCurrency}
                  availableCurrencies={availableCurrencies}
                  onChange={setToCurrency}
                />
              </div>
            </div>

            {rates && (
              <div className="converter-result-section">
                <h2 className="result-title">Conversion result</h2>
                {result !== null && conversionRate && inverseRate ? (
                  <>
                    <div className="result-main-value">
                      {getCurrencySymbol(toCurrency)}{result.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </div>
                    <div className="result-base-info">
                      {parseAmount(debouncedAmount) || 0} {fromCurrency} =
                    </div>
                    
                    <div className="result-details">
                      <div className="rate-info">
                        <span className="rate-label">Exchange Rate:</span>
                        <span className="rate-value">
                          1 {fromCurrency} = {conversionRate.toFixed(6)} {toCurrency}
                        </span>
                      </div>
                      <div className="rate-info">
                        <span className="rate-label">Inverse Rate:</span>
                        <span className="rate-value">
                          1 {toCurrency} = {inverseRate.toFixed(6)} {fromCurrency}
                        </span>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="result-placeholder">
                    Enter an amount to see the conversion result
                  </div>
                )}

                <p className="result-disclaimer">
                  Rates are for informational purposes only and may not reflect real-time market rates.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;

