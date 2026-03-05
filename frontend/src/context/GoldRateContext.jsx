import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api';

const GoldRateContext = createContext(null);

export const GoldRateProvider = ({ children }) => {
    const [goldRates, setGoldRates] = useState({ '24K': 6800, '22K': 6233, '18K': 5100 });
    const [silverRate, setSilverRate] = useState(85);
    const [lastUpdated, setLastUpdated] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchRates = useCallback(async () => {
        try {
            const { data } = await api.get('/goldrates/latest');
            if (data.success && data.rate) {
                setGoldRates(data.rate.rates);
                setSilverRate(data.rate.silverRate || 85);
                setLastUpdated(new Date(data.rate.date));
            }
        } catch { } finally { setLoading(false); }
    }, []);

    // Fetch on mount and auto-refresh every 5 mins
    useEffect(() => {
        fetchRates();
        const interval = setInterval(fetchRates, 5 * 60 * 1000);
        return () => clearInterval(interval);
    }, [fetchRates]);

    // Calculate jewellery price
    const calculatePrice = (weight, purity, makingCharges = 0, makingType = 'per_gram', gstPct = 3) => {
        const rate = goldRates[purity] || goldRates['22K'];
        const goldValue = weight * rate;
        let making = 0;
        if (makingType === 'per_gram') making = weight * makingCharges;
        else if (makingType === 'fixed') making = makingCharges;
        else making = goldValue * (makingCharges / 100);
        const subtotal = goldValue + making;
        const gst = subtotal * (gstPct / 100);
        return { goldValue, making, gst, total: subtotal + gst, rate };
    };

    return (
        <GoldRateContext.Provider value={{ goldRates, silverRate, lastUpdated, loading, fetchRates, calculatePrice }}>
            {children}
        </GoldRateContext.Provider>
    );
};

export const useGoldRate = () => useContext(GoldRateContext);
