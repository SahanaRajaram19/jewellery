import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiCheckCircle, FiInfo, FiTrendingUp, FiCalendar, FiGift } from 'react-icons/fi';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function GoldScheme() {
    const [schemes, setSchemes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSchemes = async () => {
            try {
                const { data } = await api.get('/goldscheme');
                setSchemes(data.schemes);
                setLoading(false);
            } catch (err) {
                setLoading(false);
            }
        };
        fetchSchemes();
    }, []);

    return (
        <div className="section" style={{ background: 'var(--cream-dark)' }}>
            <div className="container">
                <div className="section-title">
                    <span className="label">Smart Investment</span>
                    <h1>Shri Sanmuga Gold Saving Schemes</h1>
                    <div className="divider" />
                    <p>Plan your jewelry purchase in advance and enjoy massive benefits like zero making charges and gift bonuses.</p>
                </div>

                <div className="grid-3" style={{ marginTop: 40 }}>
                    {schemes.length > 0 ? schemes.map((scheme, i) => (
                        <motion.div
                            key={scheme._id}
                            className="card scheme-card"
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1 }}
                        >
                            <div className="scheme-header">
                                <h3>{scheme.name}</h3>
                                <div className="scheme-duration">{scheme.durationMonths} Months Plan</div>
                            </div>
                            <div className="scheme-body">
                                <div className="scheme-price">
                                    <span className="label">Starting from</span>
                                    <div className="value">₹{scheme.minAmount?.toLocaleString('en-IN')} / mo</div>
                                </div>
                                <ul className="scheme-features">
                                    <li><FiCheckCircle color="var(--success)" /> {scheme.bonusMonths}-Month Bonus payout</li>
                                    <li><FiCheckCircle color="var(--success)" /> Zero % Making Charges</li>
                                    <li><FiCheckCircle color="var(--success)" /> Zero % Wastage</li>
                                    <li><FiCheckCircle color="var(--success)" /> Redeem as Gold Coins or Jewelry</li>
                                </ul>
                                <button className="btn btn-primary" style={{ width: '100%', marginTop: 20 }}>Enroll Now</button>
                            </div>
                        </motion.div>
                    )) : (
                        // Mock data if none in DB
                        [1000, 2000, 5000].map((amt, i) => (
                            <div key={i} className="card scheme-card">
                                <div className="scheme-header">
                                    <h3>Swarna Varsha Plan</h3>
                                    <div className="scheme-duration">11 Months Plan</div>
                                </div>
                                <div className="scheme-body">
                                    <div className="scheme-price">
                                        <span className="label">Fixed Monthly Amount</span>
                                        <div className="value">₹{amt.toLocaleString('en-IN')} / mo</div>
                                    </div>
                                    <ul className="scheme-features">
                                        <li><FiCheckCircle color="var(--success)" /> 1-Month Bonus payout by SSJ</li>
                                        <li><FiCheckCircle color="var(--success)" /> Zero % Making Charges</li>
                                        <li><FiCheckCircle color="var(--success)" /> Free Diamond Voucher on completion</li>
                                    </ul>
                                    <button className="btn btn-primary" style={{ width: '100%', marginTop: 20 }}>Enroll Now</button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div style={{ marginTop: 60, background: '#fff', padding: 40, borderRadius: 16, boxShadow: 'var(--shadow-md)' }}>
                    <h2 style={{ fontFamily: 'var(--font-serif)', marginBottom: 20 }}>How it works?</h2>
                    <div className="grid-4" style={{ gap: 24 }}>
                        <div style={{ textAlign: 'center' }}>
                            <div className="step-num">01</div>
                            <h4 style={{ margin: '12px 0' }}>Choose Plan</h4>
                            <p style={{ fontSize: '0.85rem', color: 'var(--gray)' }}>Select a monthly amount that fits your budget.</p>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <div className="step-num">02</div>
                            <h4 style={{ margin: '12px 0' }}>Pay Monthly</h4>
                            <p style={{ fontSize: '0.85rem', color: 'var(--gray)' }}>Pay for 11 months via UPI, Card or Cash.</p>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <div className="step-num">03</div>
                            <h4 style={{ margin: '12px 0' }}>Get Bonus</h4>
                            <p style={{ fontSize: '0.85rem', color: 'var(--gray)' }}>We pay the 12th month installment for you!</p>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <div className="step-num">04</div>
                            <h4 style={{ margin: '12px 0' }}>Redeem</h4>
                            <p style={{ fontSize: '0.85rem', color: 'var(--gray)' }}>Buy any jewelry with zero making charges.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
