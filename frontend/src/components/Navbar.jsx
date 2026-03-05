import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useGoldRate } from '../context/GoldRateContext';
import {
    FiSearch, FiMic, FiCamera, FiHeart, FiShoppingCart,
    FiUser, FiLogOut, FiSettings, FiPackage, FiChevronDown, FiX
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

const NAV_CATEGORIES = [
    { label: 'All Jewellery', path: '/products', icon: '✨' },
    { label: 'Gold Coins', path: '/products?sub=gold_coins', icon: '🪙' },
    { label: 'Gold Bar', path: '/products?sub=gold_bar', icon: '🏅' },
    { label: 'Gold Scheme', path: '/gold-scheme', icon: '📋' },
    { label: 'Marriage', path: '/products?sub=marriage', icon: '💍' },
    { label: 'Daily Wear', path: '/products?sub=daily_wear', icon: '💫' },
    { label: 'Necklaces', path: '/products?sub=necklace', icon: '📿' },
    { label: 'Bangles', path: '/products?sub=bangle', icon: '🔮' },
    { label: 'Earrings', path: '/products?sub=earring', icon: '✦' },
    { label: 'Try-On', path: '/try-on', icon: '🪞' },
];

export default function Navbar() {
    const { user, isLoggedIn, isAdmin, logout } = useAuth();
    const { cartCount, wishlist } = useCart();
    const { goldRates, silverRate, lastUpdated } = useGoldRate();
    const navigate = useNavigate();

    const [search, setSearch] = useState('');
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [activeCategory, setActiveCategory] = useState('All Jewellery');

    useEffect(() => {
        const onScroll = () => setIsScrolled(window.scrollY > 10);
        window.addEventListener('scroll', onScroll);
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        const closeMenu = (e) => {
            if (!e.target.closest('.user-menu-wrap')) setShowUserMenu(false);
        };
        document.addEventListener('mousedown', closeMenu);
        return () => document.removeEventListener('mousedown', closeMenu);
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        if (search.trim()) navigate(`/products?search=${encodeURIComponent(search.trim())}`);
    };

    const formatRate = (val) => `₹${val?.toLocaleString('en-IN') || '—'}/g`;
    const timeAgo = lastUpdated ? new Date(lastUpdated).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '';

    return (
        <header className={`navbar ${isScrolled ? 'scrolled' : ''}`} style={isScrolled ? { boxShadow: 'var(--shadow-md)' } : {}}>
            {/* ── Top Bar ── */}
            <div className="container">
                <div className="navbar-top">

                    {/* Logo */}
                    <Link to="/" className="logo-area" style={{ textDecoration: 'none' }}>
                        <div className="logo-icon" style={{ fontSize: '1.3rem' }}>✦</div>
                        <div className="logo-text">
                            <div className="brand-name">Shri Sanmuga Jewellers</div>
                            <div className="brand-tagline">Trusted Since Decades</div>
                        </div>
                    </Link>

                    {/* Welcome */}
                    <span className="welcome-text">
                        {isLoggedIn ? `Welcome, ${user?.name || 'Guest'} ✨` : 'Welcome to Shri Sanmuga Jewellers'}
                    </span>

                    {/* Search Bar */}
                    <form className="search-bar" onSubmit={handleSearch} style={{ flex: 1, maxWidth: 560 }}>
                        <button type="submit" className="search-icon" style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}>
                            <FiSearch />
                        </button>
                        <input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search gold necklaces, bangles, rings…"
                            type="text"
                        />
                        {search && (
                            <button type="button" onClick={() => setSearch('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray)', display: 'flex' }}>
                                <FiX size={14} />
                            </button>
                        )}
                        <div className="search-actions">
                            <button type="button" title="Voice search" onClick={() => alert('Voice search feature coming soon!')}>
                                <FiMic />
                            </button>
                            <button type="button" title="Image search" onClick={() => alert('Camera search feature coming soon!')}>
                                <FiCamera />
                            </button>
                        </div>
                    </form>

                    {/* Gold Ticker */}
                    <div className="gold-ticker">
                        <div className="ticker-dot" />
                        <span>
                            22K <span className="ticker-rate">{formatRate(goldRates['22K'])}</span>
                            &nbsp;|&nbsp;
                            24K <span className="ticker-rate">{formatRate(goldRates['24K'])}</span>
                        </span>
                        {timeAgo && <span style={{ opacity: 0.5, fontSize: '0.65rem' }}>{timeAgo}</span>}
                    </div>

                    {/* Actions */}
                    <div className="navbar-actions">
                        <Link to="/wishlist" className="nav-action-btn" title="Wishlist">
                            <FiHeart />
                            {wishlist?.length > 0 && <span className="badge-count">{wishlist.length}</span>}
                        </Link>
                        <Link to="/cart" className="nav-action-btn" title="Cart">
                            <FiShoppingCart />
                            {cartCount > 0 && <span className="badge-count">{cartCount}</span>}
                        </Link>

                        {/* User Menu */}
                        <div className="user-menu-wrap" style={{ position: 'relative' }}>
                            <button
                                className="nav-action-btn"
                                onClick={() => setShowUserMenu(v => !v)}
                                style={{ gap: 4, paddingRight: 8 }}
                            >
                                <FiUser />
                                {isLoggedIn && <FiChevronDown size={12} />}
                            </button>

                            <AnimatePresence>
                                {showUserMenu && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 8, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                                        transition={{ duration: 0.15 }}
                                        style={{
                                            position: 'absolute', top: '48px', right: 0,
                                            background: '#fff', borderRadius: 'var(--radius-md)',
                                            boxShadow: 'var(--shadow-lg)', border: '1px solid var(--border)',
                                            minWidth: 200, zIndex: 2000, overflow: 'hidden'
                                        }}
                                    >
                                        {isLoggedIn ? (
                                            <>
                                                <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', background: 'var(--cream)' }}>
                                                    <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 600, fontSize: '0.95rem' }}>
                                                        {user?.name || 'My Account'}
                                                    </div>
                                                    <div style={{ fontSize: '0.72rem', color: 'var(--gray)', marginTop: 2 }}>
                                                        {user?.email || user?.phone}
                                                    </div>
                                                </div>
                                                <MenuItem icon={<FiUser />} label="My Profile" to="/profile" onClick={() => setShowUserMenu(false)} />
                                                <MenuItem icon={<FiPackage />} label="My Orders" to="/orders" onClick={() => setShowUserMenu(false)} />
                                                <MenuItem icon={<FiHeart />} label="Wishlist" to="/wishlist" onClick={() => setShowUserMenu(false)} />
                                                {isAdmin && <MenuItem icon={<FiSettings />} label="Admin Panel" to="/admin" onClick={() => setShowUserMenu(false)} style={{ color: 'var(--burnt-orange)' }} />}
                                                <div style={{ borderTop: '1px solid var(--border)' }}>
                                                    <MenuItem icon={<FiLogOut />} label="Logout" onClick={() => { logout(); setShowUserMenu(false); }} style={{ color: '#C0392B' }} />
                                                </div>
                                            </>
                                        ) : (
                                            <>
                                                <div style={{ padding: '20px 16px', textAlign: 'center' }}>
                                                    <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1rem', marginBottom: 12, color: 'var(--charcoal)' }}>
                                                        Welcome Back!
                                                    </div>
                                                    <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => { navigate('/login'); setShowUserMenu(false); }}>
                                                        Login / Register
                                                    </button>
                                                </div>
                                            </>
                                        )}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Category Nav ── */}
            <nav className="category-nav">
                <div className="container">
                    <ul>
                        {NAV_CATEGORIES.map(cat => (
                            <li key={cat.label}>
                                <Link
                                    to={cat.path}
                                    className={activeCategory === cat.label ? 'active' : ''}
                                    onClick={() => setActiveCategory(cat.label)}
                                >
                                    <span className="nav-icon">{cat.icon}</span>
                                    {cat.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            </nav>
        </header>
    );
}

function MenuItem({ icon, label, to, onClick, style }) {
    const navigate = useNavigate();
    return (
        <button
            onClick={() => { if (to) navigate(to); if (onClick) onClick(); }}
            style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '11px 16px', width: '100%', background: 'none',
                border: 'none', cursor: 'pointer', fontSize: '0.86rem',
                color: 'var(--charcoal)', transition: 'background 0.2s', textAlign: 'left',
                ...style
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--cream)'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
        >
            {icon} {label}
        </button>
    );
}
