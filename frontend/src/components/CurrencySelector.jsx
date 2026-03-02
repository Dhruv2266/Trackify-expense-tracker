import React from 'react';
import { useCurrency } from '../context/CurrencyContext';

const CurrencySelector = () => {
    const { currency, changeCurrency, currencies } = useCurrency();

    return (
        <div className="flex items-center gap-2">
            <select
                value={currency.code}
                onChange={(e) => changeCurrency(e.target.value)}
                className="bg-gray-100 dark:bg-darkBorder border-none text-gray-700 dark:text-gray-300 text-sm rounded-lg focus:ring-brandAccent focus:border-brandAccent block py-1.5 px-3 cursor-pointer outline-none transition-colors"
                title="Select Currency"
            >
                {currencies.map(c => (
                    <option key={c.code} value={c.code}>{c.code} ({c.symbol})</option>
                ))}
            </select>
        </div>
    );
};

export default CurrencySelector;
