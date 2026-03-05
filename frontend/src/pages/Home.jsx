import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import HeroSlider from '../components/HeroSlider';
import ProductCard from '../components/ProductCard';
import { useGoldRate } from '../context/GoldRateContext';
import api from '../utils/api';
import { FiChevronRight, FiTrendingUp, FiShield, FiRefreshCw, FiAward } from 'react-icons/fi';

const CATEGORIES = [
    { name: 'Gold Coins', icon: '🪙', sub: 'gold_coins', desc: 'Pure 24K & 22K coins' },
    { name: 'Gold Bar', icon: '🏅', sub: 'gold_bar', desc: 'Investment grade bars' },
    { name: 'Gold Scheme', icon: '📋', path: '/gold-scheme', desc: 'Monthly saving plans' },
    { name: 'Marriage Jewellery', icon: '💍', sub: 'marriage', desc: 'Bridal & groom sets' },
    { name: 'Daily Wear', icon: '💫', sub: 'daily_wear', desc: 'Light & comfortable' },
    { name: 'Necklaces', icon: '📿', sub: 'necklace', desc: 'Chains & layered sets' },
    { name: 'Bangles', icon: '🔮', sub: 'bangle', desc: 'Kadas & bangles' },
    { name: 'Earrings', icon: '✦', sub: 'earring', desc: 'Studs & jhumkas' },
];

const WHY_US = [
    { icon: <FiShield size={28} />, title: 'BIS Hallmarked', desc: 'Every piece is certified pure and genuine.' },
    { icon: <FiAward size={28} />, title: 'Master Craftsmen', desc: 'Handcrafted by award-winning artisans.' },
    { icon: <FiRefreshCw size={28} />, title: 'Easy Exchange', desc: '100% exchange value, no questions asked.' },
    { icon: <FiTrendingUp size={28} />, title: 'Best Gold Rate', desc: 'Transparent pricing, updated daily.' },
];

export default function Home() {
    const { goldRates, silverRate } = useGoldRate();
    const [featured, setFeatured] = useState([]);
    const [newArrivals, setNewArrivals] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const [f, n] = await Promise.all([
                    api.get('/products?featured=true&limit=8'),
                    api.get('/products?newArrival=true&limit=8')
                ]);
                setFeatured(f.data.products || []);
                setNewArrivals(n.data.products || []);
            } catch { } finally { setLoading(false); }
        };
        fetchProducts();
    }, []);

    return (
        <main>
            {/* Hero */}
            <HeroSlider />

            {/* Live Gold Rates Bar */}
            <section style={{ background: 'linear-gradient(90deg, var(--charcoal) 0%, #3D2800 100%)', padding: '16px 0' }}>
                <div className="container">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 40, overflowX: 'auto', flexWrap: 'wrap' }}>
                        <span style={{ fontFamily: 'var(--font-serif)', color: 'var(--gold-light)', fontSize: '0.85rem', fontWeight: 600, whiteSpace: 'nowrap' }}>
                            📊 Today's Gold Rates
                        </span>
                        {Object.entries(goldRates).map(([k, v]) => (
                            <div key={k} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 80 }}>
                                <span style={{ color: 'var(--gold-light)', fontSize: '0.7rem', letterSpacing: 1 }}>{k} Gold</span>
                                <span style={{ color: '#fff', fontWeight: 700, fontSize: '1rem', fontFamily: 'var(--font-serif)' }}>
                                    ₹{v?.toLocaleString('en-IN')}/g
                                </span>
                            </div>
                        ))}
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 80 }}>
                            <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.7rem', letterSpacing: 1 }}>Silver</span>
                            <span style={{ color: '#fff', fontWeight: 700, fontFamily: 'var(--font-serif)' }}>
                                ₹{silverRate?.toLocaleString('en-IN')}/g
                            </span>
                        </div>
                        <Link to="/gold-rates" className="btn btn-outline btn-sm" style={{ marginLeft: 'auto', borderColor: 'rgba(255,255,255,0.3)', color: '#fff', whiteSpace: 'nowrap' }}>
                            Rate History
                        </Link>
                    </div>
                </div>
            </section>

            {/* Categories */}
            <section className="section">
                <div className="container">
                    <div className="section-title">
                        <span className="label">Browse by Category</span>
                        <h2>Find Your Perfect Jewellery</h2>
                        <div className="divider" />
                        <p>Explore our curated collections crafted for every occasion and every moment.</p>
                    </div>
                    <div className="category-grid">
                        {CATEGORIES.map((cat, i) => (
                            <motion.div
                                key={cat.name}
                                className="category-card"
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.06 }}
                                onClick={() => navigate(cat.path || `/products?sub=${cat.sub}`)}
                            >
                                <div className="cat-icon">{cat.icon}</div>
                                <div className="cat-name">{cat.name}</div>
                                <div className="cat-count">{cat.desc}</div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Featured Products */}
            <section className="section" style={{ background: 'var(--cream-dark)', paddingTop: 60 }}>
                <div className="container">
                    <div className="section-title" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <span className="label">Handpicked For You</span>
                        <h2>Featured Collections</h2>
                        <div className="divider" />
                    </div>
                    {loading ? (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20 }}>
                            {[...Array(8)].map((_, i) => (
                                <div key={i} style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden', background: '#fff' }}>
                                    <div className="skeleton" style={{ aspectRatio: 1 }} />
                                    <div style={{ padding: 16 }}>
                                        <div className="skeleton" style={{ height: 16, marginBottom: 8, borderRadius: 4 }} />
                                        <div className="skeleton" style={{ height: 12, width: '60%', borderRadius: 4 }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : featured.length > 0 ? (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20 }}>
                            {featured.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--gray)' }}>
                            <div style={{ fontSize: '3rem', marginBottom: 16 }}>💍</div>
                            <h3 style={{ fontFamily: 'var(--font-serif)', color: 'var(--gray)' }}>Products coming soon!</h3>
                            <p>Our admin is adding beautiful jewellery. Check back soon.</p>
                        </div>
                    )}
                    <div style={{ textAlign: 'center', marginTop: 40 }}>
                        <Link to="/products?featured=true" className="btn btn-outline btn-lg">
                            View All Featured <FiChevronRight />
                        </Link>
                    </div>
                </div>
            </section>

            {/* AR Try-On Banner */}
            <section style={{ background: 'linear-gradient(135deg, var(--charcoal) 0%, #3A1A00 100%)', padding: '60px 0' }}>
                <div className="container">
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, alignItems: 'center' }}>
                        <motion.div
                            initial={{ opacity: 0, x: -40 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                        >
                            <span style={{ display: 'inline-block', background: 'var(--burnt-orange)', color: '#fff', padding: '4px 14px', borderRadius: 20, fontSize: '0.72rem', letterSpacing: 2, textTransform: 'uppercase', fontWeight: 600, marginBottom: 16 }}>
                                ✨ AI Powered Feature
                            </span>
                            <h2 style={{ fontFamily: 'var(--font-display)', color: '#fff', marginBottom: 16 }}>
                                Try Before You Buy — Virtually!
                            </h2>
                            <p style={{ color: 'rgba(255,255,255,0.75)', marginBottom: 28, lineHeight: 1.8 }}>
                                Experience the future of jewellery shopping. Use your camera to see how necklaces,
                                earrings & bangles look on you — just like trying on glasses on Lenskart!
                            </p>
                            <Link to="/try-on" className="btn btn-gold btn-lg">
                                🪞 Try On Now
                            </Link>
                        </motion.div>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            className="animate-float"
                            style={{ textAlign: 'center' }}
                        >
                            <div style={{ fontSize: '10rem', lineHeight: 1, filter: 'drop-shadow(0 0 60px rgba(212,175,55,0.4))' }}>🪞</div>
                            <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 20, flexWrap: 'wrap' }}>
                                {['Face Detection', 'Real-time Overlay', 'Multi-jewellery', 'Share & Save'].map(f => (
                                    <span key={f} style={{ padding: '5px 14px', background: 'rgba(212,175,55,0.15)', border: '1px solid rgba(212,175,55,0.3)', borderRadius: 20, fontSize: '0.75rem', color: 'var(--gold-light)' }}>
                                        ✓ {f}
                                    </span>
                                ))}
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* New Arrivals */}
            {(newArrivals.length > 0 || loading) && (
                <section className="section">
                    <div className="container">
                        <div className="section-title">
                            <span className="label">Just Arrived</span>
                            <h2>New Arrivals</h2>
                            <div className="divider" />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20 }}>
                            {loading
                                ? [...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ aspectRatio: '4/5', borderRadius: 'var(--radius-md)' }} />)
                                : newArrivals.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)
                            }
                        </div>
                        <div style={{ textAlign: 'center', marginTop: 40 }}>
                            <Link to="/products?newArrival=true" className="btn btn-primary btn-lg">
                                Shop New Arrivals <FiChevronRight />
                            </Link>
                        </div>
                    </div>
                </section>
            )}

            {/* Why Us */}
            <section className="section-sm" style={{ background: 'var(--gold-pale)' }}>
                <div className="container">
                    <div className="section-title">
                        <span className="label">Our Promise</span>
                        <h2>Why Choose Shri Sanmuga Jewellers?</h2>
                        <div className="divider" />
                    </div>
                    <div className="grid-4">
                        {WHY_US.map((item, i) => (
                            <motion.div
                                key={item.title}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                                style={{ textAlign: 'center', padding: '28px 20px' }}
                            >
                                <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg, var(--burnt-orange), var(--gold))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', margin: '0 auto 16px' }}>
                                    {item.icon}
                                </div>
                                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem', marginBottom: 8 }}>{item.title}</h3>
                                <p style={{ fontSize: '0.85rem', color: 'var(--charcoal-light)' }}>{item.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Gold Scheme CTA */}
            <section style={{ background: 'linear-gradient(135deg, #1A0A00, #3D1A00)', padding: '60px 0' }}>
                <div className="container" style={{ textAlign: 'center' }}>
                    <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                        <div style={{ fontSize: '3rem', marginBottom: 16 }}>🏅</div>
                        <h2 style={{ fontFamily: 'var(--font-display)', color: '#fff', marginBottom: 12 }}>
                            Start Your Gold Saving Journey Today
                        </h2>
                        <p style={{ color: 'rgba(255,255,255,0.7)', marginBottom: 28, maxWidth: 500, margin: '0 auto 28px' }}>
                            Join thousands of families who save monthly and redeem in pure gold or beautiful jewellery.
                        </p>
                        <Link to="/gold-scheme" className="btn btn-gold btn-lg">📋 Explore Gold Schemes</Link>
                    </motion.div>
                </div>
            </section>
        </main>
    );
}
