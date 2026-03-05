import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const SLIDES = [
    {
        id: 1,
        tag: 'New Collection 2024',
        title: 'Timeless Gold Jewellery for Every Occasion',
        subtitle: 'Crafted with love, worn with pride. Explore our exquisite 22K gold collection.',
        cta: 'Shop Now',
        ctaLink: '/products',
        bg: 'linear-gradient(135deg, #1a0a00 0%, #3d1a00 50%, #5c2a00 100%)',
        accent: '#D4AF37',
        emoji: '✨'
    },
    {
        id: 2,
        tag: 'Bridal Collection',
        title: 'Make Your Wedding Day Unforgettable',
        subtitle: 'From delicate mangalsutras to grand bridal sets — your perfect wedding jewellery awaits.',
        cta: 'Explore Bridal',
        ctaLink: '/products?sub=marriage',
        bg: 'linear-gradient(135deg, #2C0A0A 0%, #5C1818 50%, #8B2020 100%)',
        accent: '#F5D76E',
        emoji: '💍'
    },
    {
        id: 3,
        tag: 'Gold Saving Scheme',
        title: 'Invest in Gold, Secure Your Future',
        subtitle: 'Join our Gold Saving Scheme — pay monthly, redeem in pure gold or jewellery.',
        cta: 'Know More',
        ctaLink: '/gold-scheme',
        bg: 'linear-gradient(135deg, #0A1A0A 0%, #1A3A1A 50%, #2A5A2A 100%)',
        accent: '#D4AF37',
        emoji: '🏅'
    },
    {
        id: 4,
        tag: 'AR Try-On Feature',
        title: 'Try Before You Buy — Virtually!',
        subtitle: 'Use our AI-powered Jewellery Try-On to see how pieces look on you, from home.',
        cta: 'Try It Now',
        ctaLink: '/try-on',
        bg: 'linear-gradient(135deg, #0A0A2A 0%, #1A1A5A 50%, #2A2A8A 100%)',
        accent: '#F5C518',
        emoji: '🪞'
    },
    {
        id: 5,
        tag: 'Daily Wear Collection',
        title: 'Elegant Gold for Every Day',
        subtitle: 'Lightweight, comfortable, stunning. Our daily wear collection is perfect for every moment.',
        cta: 'Shop Daily Wear',
        ctaLink: '/products?sub=daily_wear',
        bg: 'linear-gradient(135deg, #1A0A1A 0%, #3A1A3A 50%, #5A2A5A 100%)',
        accent: '#F5D76E',
        emoji: '💫'
    }
];

export default function HeroSlider() {
    const [current, setCurrent] = useState(0);
    const [paused, setPaused] = useState(false);

    const next = useCallback(() => setCurrent(c => (c + 1) % SLIDES.length), []);
    const prev = useCallback(() => setCurrent(c => (c - 1 + SLIDES.length) % SLIDES.length), []);

    // Auto-advance every 5s
    useEffect(() => {
        if (paused) return;
        const t = setInterval(next, 5000);
        return () => clearInterval(t);
    }, [next, paused]);

    return (
        <div
            className="hero-slider"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
        >
            {SLIDES.map((slide, idx) => (
                <div key={slide.id} className={`hero-slide ${idx === current ? 'active' : ''}`}>
                    {/* Background */}
                    <div
                        className="hero-slide-bg"
                        style={{ background: slide.bg }}
                    >
                        {/* Decorative gold orb */}
                        <div style={{
                            position: 'absolute', right: '8%', top: '50%', transform: 'translateY(-50%)',
                            width: 380, height: 380, borderRadius: '50%',
                            background: `radial-gradient(circle, ${slide.accent}22 0%, ${slide.accent}08 60%, transparent 80%)`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                            <div style={{
                                width: 260, height: 260, borderRadius: '50%',
                                background: `radial-gradient(circle, ${slide.accent}33 0%, transparent 70%)`,
                                border: `1px solid ${slide.accent}40`,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '7rem', filter: 'drop-shadow(0 0 40px ' + slide.accent + '66)'
                            }}>
                                {slide.emoji}
                            </div>
                        </div>

                        {/* Grid pattern overlay */}
                        <div style={{
                            position: 'absolute', inset: 0,
                            backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 60px, ${slide.accent}08 60px, ${slide.accent}08 61px), repeating-linear-gradient(90deg, transparent, transparent 60px, ${slide.accent}08 60px, ${slide.accent}08 61px)`
                        }} />
                    </div>

                    {/* Content */}
                    <AnimatePresence mode="wait">
                        {idx === current && (
                            <motion.div
                                className="hero-slide-content"
                                initial={{ opacity: 0, x: -60 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 40 }}
                                transition={{ duration: 0.6, ease: 'easeOut' }}
                            >
                                <motion.span
                                    className="tag"
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2 }}
                                >
                                    {slide.tag}
                                </motion.span>
                                <motion.h1
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.3 }}
                                    style={{ color: '#fff', fontFamily: 'var(--font-display)' }}
                                >
                                    {slide.title}
                                </motion.h1>
                                <motion.p
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.4 }}
                                    style={{ color: 'rgba(255,255,255,0.85)' }}
                                >
                                    {slide.subtitle}
                                </motion.p>
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.5 }}
                                    style={{ display: 'flex', gap: 12 }}
                                >
                                    <Link to={slide.ctaLink} className="btn btn-gold btn-lg">{slide.cta}</Link>
                                    <Link to="/products" className="btn btn-outline btn-lg" style={{ borderColor: 'rgba(255,255,255,0.4)', color: '#fff' }}>
                                        View All
                                    </Link>
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            ))}

            {/* Arrows */}
            <div className="hero-arrows">
                <button className="hero-arrow hero-arrow-prev" onClick={prev} aria-label="Previous">
                    <FiChevronLeft size={20} />
                </button>
                <button className="hero-arrow hero-arrow-next" onClick={next} aria-label="Next">
                    <FiChevronRight size={20} />
                </button>
            </div>

            {/* Dots */}
            <div className="hero-dots">
                {SLIDES.map((_, i) => (
                    <button
                        key={i}
                        className={`hero-dot ${i === current ? 'active' : ''}`}
                        onClick={() => setCurrent(i)}
                        aria-label={`Go to slide ${i + 1}`}
                    />
                ))}
            </div>

            {/* Progress bar */}
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, background: 'rgba(255,255,255,0.15)' }}>
                <motion.div
                    key={current}
                    initial={{ width: '0%' }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 5, ease: 'linear' }}
                    style={{ height: '100%', background: 'var(--gold)' }}
                />
            </div>
        </div>
    );
}
