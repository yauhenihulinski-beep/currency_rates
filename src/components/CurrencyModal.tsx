import React, { useState, useEffect, useRef, useCallback } from 'react';
import { getCurrencyName, getCurrencySymbol } from '../utils/currencyData';
import './CurrencyModal.css';

interface CurrencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCurrency: string;
  availableCurrencies: string[];
  onSelect: (currency: string) => void;
}

export function CurrencyModal({
  isOpen,
  onClose,
  selectedCurrency,
  availableCurrencies,
  onSelect,
}: CurrencyModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [focusedIndex, setFocusedIndex] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  const filteredCurrencies = availableCurrencies.filter((code) => {
    const name = getCurrencyName(code).toLowerCase();
    const codeLower = code.toLowerCase();
    const query = searchQuery.toLowerCase();
    return name.includes(query) || codeLower.includes(query);
  });

  useEffect(() => {
    if (isOpen) {
      setSearchQuery('');
      setFocusedIndex(0);
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setFocusedIndex((prev) => {
          const next = Math.min(prev + 1, filteredCurrencies.length - 1);
          itemRefs.current[next]?.scrollIntoView({ block: 'nearest' });
          return next;
        });
        return;
      }

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setFocusedIndex((prev) => {
          const next = Math.max(prev - 1, 0);
          itemRefs.current[next]?.scrollIntoView({ block: 'nearest' });
          return next;
        });
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredCurrencies[focusedIndex]) {
          onSelect(filteredCurrencies[focusedIndex]);
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredCurrencies, focusedIndex, onSelect, onClose]);

  useEffect(() => {
    setFocusedIndex(0);
  }, [searchQuery]);

  useEffect(() => {
    if (itemRefs.current[focusedIndex]) {
      itemRefs.current[focusedIndex]?.scrollIntoView({ block: 'nearest' });
    }
  }, [focusedIndex]);

  const handleSelect = useCallback(
    (currency: string) => {
      onSelect(currency);
      onClose();
    },
    [onSelect, onClose]
  );

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Select currency</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <p className="modal-instructions">
          Choose a currency from the list below or use the search bar to find a specific currency.
        </p>

        <div className="modal-search">
          <span className="search-icon">🔍</span>
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Input"
            className="search-input"
          />
        </div>

        <div className="modal-list" ref={listRef}>
          {filteredCurrencies.length === 0 ? (
            <div className="modal-empty">No currencies found</div>
          ) : (
            filteredCurrencies.map((code, index) => {
              const isSelected = code === selectedCurrency;
              const isFocused = index === focusedIndex;

              return (
                <div
                  key={code}
                  ref={(el) => (itemRefs.current[index] = el)}
                  className={`modal-item ${isSelected ? 'selected' : ''} ${isFocused ? 'focused' : ''}`}
                  onClick={() => handleSelect(code)}
                  onMouseEnter={() => setFocusedIndex(index)}
                >
                  <div className="currency-icon">
                    {getCurrencySymbol(code)}
                  </div>
                  <div className="currency-info">
                    <div className="currency-code">{code}</div>
                    <div className="currency-name">{getCurrencyName(code)}</div>
                  </div>
                  {isSelected && <span className="checkmark">✓</span>}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}



