import { Link } from 'react-router-dom';
import { FiInstagram, FiYoutube, FiFacebook, FiMapPin, FiPhone, FiMail, FiClock } from 'react-icons/fi';

export default function Footer() {
    const year = new Date().getFullYear();

    return (
        <footer className="footer">
            <div className="container">
                <div className="footer-grid">
                    {/* Brand */}
                    <div className="footer-brand">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                            <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg, var(--burnt-orange), var(--gold))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', color: '#fff' }}>✦</div>
                            <div className="brand">Shri Sanmuga Jewellers</div>
                        </div>
                        <p>
                            Trusted by generations. We craft exquisite gold and diamond jewellery with unmatched
                            craftsmanship. Every piece tells a story of love, tradition, and timeless elegance.
                        </p>
                        <div style={{ marginTop: 20 }}>
                            <div style={{ fontSize: '0.72rem', color: 'var(--gold-light)', letterSpacing: 2, textTransform: 'uppercase', fontWeight: 600, marginBottom: 10 }}>
                                BIS HALLMARKED · 22K / 24K GOLD
                            </div>
                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                {['BIS Hallmark', 'GST Compliant', 'Pure 22K', 'Easy Returns'].map(tag => (
                                    <span key={tag} style={{ padding: '3px 10px', background: 'rgba(212,175,55,0.15)', border: '1px solid rgba(212,175,55,0.3)', borderRadius: 20, fontSize: '0.7rem', color: 'var(--gold-light)' }}>
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        </div>
                        <div className="footer-social" style={{ marginTop: 20 }}>
                            <a href="#" aria-label="Instagram"><FiInstagram /></a>
                            <a href="#" aria-label="Facebook"><FiFacebook /></a>
                            <a href="#" aria-label="YouTube"><FiYoutube /></a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="footer-col">
                        <h4>Quick Links</h4>
                        <ul>
                            {[
                                { label: 'Gold Coins', path: '/products?sub=gold_coins' },
                                { label: 'Gold Bar', path: '/products?sub=gold_bar' },
                                { label: 'Gold Scheme', path: '/gold-scheme' },
                                { label: 'Bridal Collection', path: '/products?sub=marriage' },
                                { label: 'Daily Wear', path: '/products?sub=daily_wear' },
                                { label: 'New Arrivals', path: '/products?newArrival=true' },
                                { label: 'Best Sellers', path: '/products?bestSeller=true' },
                                { label: 'AR Try-On', path: '/try-on' },
                            ].map(l => (
                                <li key={l.label}><Link to={l.path}>{l.label}</Link></li>
                            ))}
                        </ul>
                    </div>

                    {/* Support */}
                    <div className="footer-col">
                        <h4>Customer Support</h4>
                        <ul>
                            {[
                                { label: 'My Account', path: '/profile' },
                                { label: 'My Orders', path: '/orders' },
                                { label: 'Wishlist', path: '/wishlist' },
                                { label: 'Track Order', path: '/orders' },
                                { label: 'Exchange Policy', path: '/exchange-policy' },
                                { label: 'Gold Rate Today', path: '/gold-rates' },
                                { label: 'Contact Us', path: '/contact' },
                                { label: 'FAQ', path: '/faq' },
                            ].map(l => (
                                <li key={l.label}><Link to={l.path}>{l.label}</Link></li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact */}
                    <div className="footer-col">
                        <h4>Visit Us</h4>
                        <ul>
                            <li style={{ marginBottom: 16 }}>
                                <div style={{ display: 'flex', gap: 8, color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem' }}>
                                    <FiMapPin style={{ flexShrink: 0, marginTop: 2, color: 'var(--gold-light)' }} />
                                    <span>123 Gold Street, Jewellers Colony,<br />Chennai, Tamil Nadu — 600001</span>
                                </div>
                            </li>
                            <li style={{ marginBottom: 12 }}>
                                <div style={{ display: 'flex', gap: 8, color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem', alignItems: 'center' }}>
                                    <FiPhone style={{ color: 'var(--gold-light)', flexShrink: 0 }} />
                                    <a href="tel:+919876543210" style={{ color: 'rgba(255,255,255,0.6)' }}>+91 98765 43210</a>
                                </div>
                            </li>
                            <li style={{ marginBottom: 12 }}>
                                <div style={{ display: 'flex', gap: 8, color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem', alignItems: 'center' }}>
                                    <FiMail style={{ color: 'var(--gold-light)', flexShrink: 0 }} />
                                    <a href="mailto:info@shrisanmuga.com" style={{ color: 'rgba(255,255,255,0.6)' }}>info@shrisanmuga.com</a>
                                </div>
                            </li>
                            <li>
                                <div style={{ display: 'flex', gap: 8, color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem', alignItems: 'flex-start' }}>
                                    <FiClock style={{ color: 'var(--gold-light)', flexShrink: 0, marginTop: 2 }} />
                                    <span>Mon – Sat: 9:00 AM – 8:00 PM<br />Sunday: 10:00 AM – 6:00 PM</span>
                                </div>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="footer-bottom">
                    <span>© {year} Shri Sanmuga Jewellers. All rights reserved.</span>
                    <div style={{ display: 'flex', gap: 20 }}>
                        <Link to="/privacy" style={{ color: 'rgba(255,255,255,0.4)' }}>Privacy Policy</Link>
                        <Link to="/terms" style={{ color: 'rgba(255,255,255,0.4)' }}>Terms of Service</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
