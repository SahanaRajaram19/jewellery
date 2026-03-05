import { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        try { return JSON.parse(localStorage.getItem('ssj_user')); } catch { return null; }
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Listen for forced logout
        const handleLogout = () => { setUser(null); };
        window.addEventListener('auth-logout', handleLogout);
        return () => window.removeEventListener('auth-logout', handleLogout);
    }, []);

    // Send OTP
    const sendOtp = async (type, value, name = '') => {
        setLoading(true);
        try {
            const { data } = await api.post('/auth/send-otp', { type, value, name });
            return data;
        } catch (err) {
            throw new Error(err.response?.data?.message || 'Failed to send OTP');
        } finally {
            setLoading(false);
        }
    };

    // Verify OTP
    const verifyOtp = async (type, value, otp, name = '') => {
        setLoading(true);
        try {
            const { data } = await api.post('/auth/verify-otp', { type, value, otp, name });
            if (data.success) {
                localStorage.setItem('ssj_token', data.token);
                localStorage.setItem('ssj_user', JSON.stringify(data.user));
                setUser(data.user);
                toast.success(data.message);
            }
            return data;
        } catch (err) {
            throw new Error(err.response?.data?.message || 'Verification failed');
        } finally {
            setLoading(false);
        }
    };

    // Logout
    const logout = () => {
        localStorage.removeItem('ssj_token');
        localStorage.removeItem('ssj_user');
        setUser(null);
        toast.success('Logged out successfully');
    };

    // Update user profile
    const updateProfile = async (updates) => {
        try {
            const { data } = await api.put('/auth/profile', updates);
            const updatedUser = { ...user, ...data.user };
            localStorage.setItem('ssj_user', JSON.stringify(updatedUser));
            setUser(updatedUser);
            return data;
        } catch (err) {
            throw new Error(err.response?.data?.message || 'Update failed');
        }
    };

    return (
        <AuthContext.Provider value={{
            user, loading, sendOtp, verifyOtp, logout, updateProfile,
            isLoggedIn: !!user, isAdmin: user?.role === 'admin'
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be inside AuthProvider');
    return ctx;
};
