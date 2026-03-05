import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { FiMail, FiPhone, FiArrowRight, FiArrowLeft, FiEdit2, FiCheck } from 'react-icons/fi';
import toast from 'react-hot-toast';

const STEPS = { INPUT: 'input', OTP: 'otp', NAME: 'name' };

export default function Login() {
    const { sendOtp, verifyOtp, loading, isLoggedIn } = useAuth();
    const navigate = useNavigate();

    const [type, setType] = useState('phone'); // 'phone' | 'email'
    const [value, setValue] = useState('');
    const [name, setName] = useState('');
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [step, setStep] = useState(STEPS.INPUT);
    const [isNewUser, setIsNewUser] = useState(false);
    const [error, setError] = useState('');
    const [countdown, setCountdown] = useState(0);
    const [devOtp, setDevOtp] = useState('');
    const otpRefs = useRef([]);

    // Redirect if already logged in
    useEffect(() => {
        if (isLoggedIn) navigate('/', { replace: true });
    }, [isLoggedIn, navigate]);

    // Countdown timer for resend
    useEffect(() => {
        if (countdown <= 0) return;
        const t = setTimeout(() => setCountdown(c => c - 1), 1000);
        return () => clearTimeout(t);
    }, [countdown]);

    // ── Send OTP ──────────────────────────────────────────────────────────────
    const handleSendOtp = async (e) => {
        e.preventDefault();
        setError('');
        if (!value.trim()) { setError('Please enter your ' + (type === 'email' ? 'email address' : 'mobile number')); return; }

        try {
            const res = await sendOtp(type, value.trim());
            setIsNewUser(res.isNewUser);
            setStep(STEPS.OTP);
            setCountdown(60);
            if (res.devOtp) { setDevOtp(res.devOtp); toast('DEV MODE: OTP is ' + res.devOtp, { icon: '🔑', duration: 10000 }); }
            toast.success(`OTP sent to ${res.sentTo}`);
        } catch (err) {
            setError(err.message);
        }
    };

    // ── OTP Input Handling ───────────────────────────────────────────────────
    const handleOtpKey = (e, idx) => {
        const val = e.target.value.replace(/\D/g, '');
        const newOtp = [...otp];
        if (val.length > 1) {
            // Handle paste
            const digits = val.slice(0, 6).split('');
            digits.forEach((d, i) => { if (idx + i < 6) newOtp[idx + i] = d; });
            setOtp(newOtp);
            const nextIdx = Math.min(idx + digits.length, 5);
            setTimeout(() => otpRefs.current[nextIdx]?.focus(), 10);
            return;
        }
        newOtp[idx] = val;
        setOtp(newOtp);
        if (val && idx < 5) setTimeout(() => otpRefs.current[idx + 1]?.focus(), 10);
    };

    const handleOtpKeyDown = (e, idx) => {
        if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
            const newOtp = [...otp];
            newOtp[idx - 1] = '';
            setOtp(newOtp);
            setTimeout(() => otpRefs.current[idx - 1]?.focus(), 10);
        }
    };

    // ── Verify OTP ────────────────────────────────────────────────────────────
    const handleVerify = async (e) => {
        e.preventDefault();
        setError('');
        const otpCode = otp.join('');
        if (otpCode.length < 6) { setError('Please enter the complete 6-digit OTP'); return; }

        try {
            const res = await verifyOtp(type, value.trim(), otpCode, name);
            if (res.isNewUser && !name) {
                setIsNewUser(true);
                setStep(STEPS.NAME);
                return;
            }
            navigate(localStorage.getItem('returnTo') || '/');
        } catch (err) {
            setError(err.message);
            // Shake animation on error
        }
    };

    // ── Complete Profile (new users) ──────────────────────────────────────────
    const handleCompleteName = async (e) => {
        e.preventDefault();
        const otpCode = otp.join('');
        try {
            await verifyOtp(type, value.trim(), otpCode, name.trim());
            navigate('/');
        } catch (err) {
            setError(err.message);
        }
    };

    // ── Resend OTP ────────────────────────────────────────────────────────────
    const handleResend = async () => {
        if (countdown > 0) return;
        try {
            const res = await sendOtp(type, value.trim());
            setCountdown(60);
            setOtp(['', '', '', '', '', '']);
            if (res.devOtp) { setDevOtp(res.devOtp); toast('DEV MODE: OTP is ' + res.devOtp, { icon: '🔑', duration: 10000 }); }
            toast.success('New OTP sent!');
        } catch (err) {
            setError(err.message);
        }
    };

    const maskedValue = type === 'email'
        ? value.replace(/(.{2})(.*)(@.*)/, '$1****$3')
        : value.replace(/(\d{2})\d{6}(\d{2})/, '$1XXXXXX$2');

    return (
        <div className="auth-page">
            <motion.div
                className="auth-card"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                {/* Header */}
                <div className="auth-header">
                    <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>✦</div>
                    <div className="logo">Shri Sanmuga Jewellers</div>
                    <div className="subtitle">
                        {step === STEPS.INPUT && 'Login or create your account'}
                        {step === STEPS.OTP && `Enter the OTP sent to ${maskedValue}`}
                        {step === STEPS.NAME && 'Welcome! Complete your profile'}
                    </div>
                </div>

                {/* Body */}
                <div className="auth-body">
                    <AnimatePresence mode="wait">

                        {/* ── Step 1: Input ── */}
                        {step === STEPS.INPUT && (
                            <motion.div key="input" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                                <div className="auth-toggle">
                                    <button className={type === 'phone' ? 'active' : ''} onClick={() => { setType('phone'); setValue(''); setError(''); }}>
                                        📱 Mobile Number
                                    </button>
                                    <button className={type === 'email' ? 'active' : ''} onClick={() => { setType('email'); setValue(''); setError(''); }}>
                                        📧 Email Address
                                    </button>
                                </div>

                                <form onSubmit={handleSendOtp}>
                                    <div className="form-group">
                                        <label className="form-label">
                                            {type === 'phone' ? 'Mobile Number' : 'Email Address'}
                                        </label>
                                        <div style={{ position: 'relative' }}>
                                            <div style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--burnt-orange)', display: 'flex' }}>
                                                {type === 'phone' ? <FiPhone /> : <FiMail />}
                                            </div>
                                            <input
                                                className="form-input"
                                                style={{ paddingLeft: 44 }}
                                                type={type === 'phone' ? 'tel' : 'email'}
                                                placeholder={type === 'phone' ? 'Enter 10-digit mobile number' : 'Enter your email address'}
                                                value={value}
                                                onChange={e => { setValue(e.target.value); setError(''); }}
                                                maxLength={type === 'phone' ? 10 : undefined}
                                                autoFocus
                                            />
                                        </div>
                                        {error && <div className="form-error">⚠️ {error}</div>}
                                    </div>

                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
                                        disabled={loading}
                                    >
                                        {loading ? <span className="spinner" /> : <>Get OTP <FiArrowRight /></>}
                                    </button>
                                </form>

                                <p style={{ textAlign: 'center', fontSize: '0.78rem', color: 'var(--gray)', marginTop: 20 }}>
                                    By continuing, you agree to our{' '}
                                    <a href="/terms" style={{ color: 'var(--burnt-orange)' }}>Terms</a> &{' '}
                                    <a href="/privacy" style={{ color: 'var(--burnt-orange)' }}>Privacy Policy</a>
                                </p>
                            </motion.div>
                        )}

                        {/* ── Step 2: OTP ── */}
                        {step === STEPS.OTP && (
                            <motion.div key="otp" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                                <div style={{ textAlign: 'center', marginBottom: 20 }}>
                                    <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>🔐</div>
                                    <p style={{ fontSize: '0.88rem', color: 'var(--charcoal-light)' }}>
                                        OTP sent to <strong>{maskedValue}</strong>
                                    </p>
                                    <button
                                        onClick={() => { setStep(STEPS.INPUT); setOtp(['', '', '', '', '', '']); setError(''); }}
                                        style={{ fontSize: '0.78rem', color: 'var(--burnt-orange)', background: 'none', border: 'none', cursor: 'pointer', marginTop: 4, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                                    >
                                        <FiEdit2 size={12} /> Change
                                    </button>
                                </div>

                                {devOtp && (
                                    <div style={{ background: '#FFF3CD', border: '1px solid #D4AF37', borderRadius: 8, padding: '8px 12px', fontSize: '0.78rem', color: '#856404', margin: '0 0 16px', textAlign: 'center' }}>
                                        🔑 Dev OTP: <strong>{devOtp}</strong>
                                    </div>
                                )}

                                <form onSubmit={handleVerify}>
                                    <div className="otp-inputs">
                                        {otp.map((digit, i) => (
                                            <input
                                                key={i}
                                                ref={el => otpRefs.current[i] = el}
                                                className={`otp-input ${digit ? 'filled' : ''}`}
                                                type="text"
                                                inputMode="numeric"
                                                maxLength={6}
                                                value={digit}
                                                onChange={e => handleOtpKey(e, i)}
                                                onKeyDown={e => handleOtpKeyDown(e, i)}
                                                autoFocus={i === 0}
                                            />
                                        ))}
                                    </div>

                                    {error && <div className="form-error" style={{ textAlign: 'center', marginBottom: 12 }}>⚠️ {error}</div>}

                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        style={{ width: '100%', justifyContent: 'center' }}
                                        disabled={loading || otp.join('').length < 6}
                                    >
                                        {loading ? <span className="spinner" /> : <><FiCheck /> Verify OTP</>}
                                    </button>

                                    <div style={{ textAlign: 'center', marginTop: 16, fontSize: '0.82rem', color: 'var(--gray)' }}>
                                        Didn't receive?{' '}
                                        {countdown > 0 ? (
                                            <span>Resend in <strong>{countdown}s</strong></span>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={handleResend}
                                                style={{ color: 'var(--burnt-orange)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
                                            >
                                                Resend OTP
                                            </button>
                                        )}
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => { setStep(STEPS.INPUT); setOtp(['', '', '', '', '', '']); setError(''); }}
                                        style={{ display: 'flex', alignItems: 'center', gap: 6, margin: '12px auto 0', fontSize: '0.8rem', color: 'var(--gray)', background: 'none', border: 'none', cursor: 'pointer' }}
                                    >
                                        <FiArrowLeft size={14} /> Go Back
                                    </button>
                                </form>
                            </motion.div>
                        )}

                        {/* ── Step 3: Name (new users) ── */}
                        {step === STEPS.NAME && (
                            <motion.div key="name" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                                <div style={{ textAlign: 'center', marginBottom: 24 }}>
                                    <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>🎉</div>
                                    <h3 style={{ fontFamily: 'var(--font-serif)', color: 'var(--charcoal)' }}>Welcome to the Family!</h3>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--gray)', marginTop: 6 }}>Please tell us your name to personalise your experience.</p>
                                </div>

                                <form onSubmit={handleCompleteName}>
                                    <div className="form-group">
                                        <label className="form-label">Your Full Name</label>
                                        <input
                                            className="form-input"
                                            type="text"
                                            placeholder="e.g. Priya Raman"
                                            value={name}
                                            onChange={e => setName(e.target.value)}
                                            autoFocus
                                        />
                                    </div>

                                    {error && <div className="form-error">⚠️ {error}</div>}

                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
                                        disabled={loading || !name.trim()}
                                    >
                                        {loading ? <span className="spinner" /> : <>Continue <FiArrowRight /></>}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleCompleteName}
                                        style={{ display: 'block', width: '100%', textAlign: 'center', fontSize: '0.78rem', color: 'var(--gray)', background: 'none', border: 'none', cursor: 'pointer', marginTop: 12 }}
                                    >
                                        Skip for now
                                    </button>
                                </form>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    );
}
