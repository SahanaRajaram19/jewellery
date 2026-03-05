import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
    const [cart, setCart] = useState(() => {
        try { return JSON.parse(localStorage.getItem('ssj_cart')) || []; } catch { return []; }
    });
    const [wishlist, setWishlist] = useState([]);
    const { isLoggedIn } = useAuth();

    // Persist cart
    useEffect(() => {
        localStorage.setItem('ssj_cart', JSON.stringify(cart));
    }, [cart]);

    // Load wishlist from API if logged in
    const loadWishlist = useCallback(async () => {
        if (!isLoggedIn) return;
        try {
            const { data } = await api.get('/wishlist');
            const ids = data.wishlist?.items?.map(i => i.product?._id || i.product) || [];
            setWishlist(ids);
        } catch { }
    }, [isLoggedIn]);

    useEffect(() => { loadWishlist(); }, [loadWishlist]);

    // Add to cart
    const addToCart = (product, quantity = 1) => {
        setCart(prev => {
            const exists = prev.find(i => i._id === product._id);
            if (exists) {
                toast.success('Quantity updated in cart');
                return prev.map(i => i._id === product._id ? { ...i, quantity: i.quantity + quantity } : i);
            }
            toast.success('Added to cart!');
            return [...prev, { ...product, quantity }];
        });
    };

    // Remove from cart
    const removeFromCart = (productId) => {
        setCart(prev => prev.filter(i => i._id !== productId));
        toast.success('Removed from cart');
    };

    // Update quantity
    const updateQty = (productId, qty) => {
        if (qty < 1) return removeFromCart(productId);
        setCart(prev => prev.map(i => i._id === productId ? { ...i, quantity: qty } : i));
    };

    // Clear cart
    const clearCart = () => setCart([]);

    // Toggle wishlist
    const toggleWishlist = async (productId) => {
        if (!isLoggedIn) {
            toast.error('Please login to save wishlist');
            return false;
        }
        try {
            const { data } = await api.post(`/wishlist/toggle/${productId}`);
            setWishlist(prev =>
                data.action === 'added' ? [...prev, productId] : prev.filter(id => id !== productId)
            );
            toast.success(data.message);
            return data.action;
        } catch {
            toast.error('Wishlist update failed');
        }
    };

    const isInWishlist = (productId) => wishlist.includes(productId);

    const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
    const cartTotal = cart.reduce((sum, i) => sum + (i.basePrice || 0) * i.quantity, 0);

    return (
        <CartContext.Provider value={{
            cart, cartCount, cartTotal,
            addToCart, removeFromCart, updateQty, clearCart,
            wishlist, toggleWishlist, isInWishlist,
            loadWishlist
        }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const ctx = useContext(CartContext);
    if (!ctx) throw new Error('useCart must be inside CartProvider');
    return ctx;
};
