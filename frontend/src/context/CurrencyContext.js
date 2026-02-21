import React, { createContext, useContext, useCallback } from 'react';
import { useAuth } from './AuthContext';

const CurrencyContext = createContext();

export const CurrencyProvider = ({ children }) => {
  const { user } = useAuth();
  const currency = user?.currency || 'USD';

  // Simply format the number in the user's chosen currency — no conversion
  const fmt = useCallback((amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount || 0);
  }, [currency]);

  return (
    <CurrencyContext.Provider value={{ currency, fmt }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => useContext(CurrencyContext);
