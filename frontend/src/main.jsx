import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';

// Context Providers
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { GoldRateProvider } from './context/GoldRateContext';

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <BrowserRouter>
            <AuthProvider>
                <GoldRateProvider>
                    <CartProvider>
                        <App />
                    </CartProvider>
                </GoldRateProvider>
            </AuthProvider>
        </BrowserRouter>
    </React.StrictMode>
);
