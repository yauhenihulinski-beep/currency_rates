import React, { useState } from 'react';
import { getCurrencyName, getCurrencySymbol } from '../utils/currencyData';
import { CurrencyModal } from './CurrencyModal';
import './CurrencySelector.css';

interface CurrencySelectorProps {
  label: string;
  value: string;
  availableCurrencies: string[];
  onChange: (currency: string) => void;
}

export function CurrencySelector({
  label,
  value,
  availableCurrencies,
  onChange,
}: CurrencySelectorProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleClick = () => {
    setIsModalOpen(true);
  };

  const handleSelect = (currency: string) => {
    onChange(currency);
    setIsModalOpen(false);
  };

  return (
    <>
      <div className="currency-selector-group">
        <label>{label}</label>
        <button
          type="button"
          className="currency-selector-button"
          onClick={handleClick}
          aria-label={`Select ${label.toLowerCase()} currency`}
        >
          <div className="currency-icon">{getCurrencySymbol(value)}</div>
          <div className="currency-display">
            <div className="currency-code">{value}</div>
            <div className="currency-name">{getCurrencyName(value)}</div>
          </div>
          <span className="dropdown-arrow">▼</span>
        </button>
      </div>

      <CurrencyModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        selectedCurrency={value}
        availableCurrencies={availableCurrencies}
        onSelect={handleSelect}
      />
    </>
  );
}



