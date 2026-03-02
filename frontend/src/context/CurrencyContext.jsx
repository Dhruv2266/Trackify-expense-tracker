import React, { createContext, useState, useEffect, useContext } from 'react';

const CurrencyContext = createContext();

export const currencies = [
    { code: 'USD', symbol: '$', name: 'US Dollar' },
    { code: 'EUR', symbol: '€', name: 'Euro' },
    { code: 'GBP', symbol: '£', name: 'British Pound' },
    { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
    { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
    { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
    { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
];

export const CurrencyProvider = ({ children }) => {
    // Check local storage or default to USD
    const [currency, setCurrency] = useState(() => {
        const saved = localStorage.getItem('currency');
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                return currencies[0];
            }
        }
        return currencies[0];
    });

    useEffect(() => {
        localStorage.setItem('currency', JSON.stringify(currency));
    }, [currency]);

    const changeCurrency = (code) => {
        const newCur = currencies.find(c => c.code === code);
        if (newCur) setCurrency(newCur);
    };

    return (
        <CurrencyContext.Provider value={{ currency, changeCurrency, currencies }}>
            {children}
        </CurrencyContext.Provider>
    );
};

export const useCurrency = () => useContext(CurrencyContext);
