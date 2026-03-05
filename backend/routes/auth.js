const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { generateOTP, sendEmailOTP, sendSMSOTP } = require('../utils/otpService');

// ─── Helper: Generate JWT ────────────────────────────────────────────────────
const signToken = (userId, role) => {
    return jwt.sign({ id: userId, role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE
    });
};

// ─── Helper: Validate Email ──────────────────────────────────────────────────
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// ─── Helper: Validate Indian Phone ──────────────────────────────────────────
const isValidPhone = (phone) => /^[6-9]\d{9}$/.test(phone.replace(/\s/g, ''));

// ────────────────────────────────────────────────────────────────────────────
// POST /api/auth/send-otp
// Body: { type: 'email'|'phone', value: 'user@example.com'|'9876543210' }
// ────────────────────────────────────────────────────────────────────────────
router.post('/send-otp', async (req, res) => {
    try {
        const { type, value, name } = req.body;

        if (!type || !value) {
            return res.status(400).json({ success: false, message: 'Please provide type (email/phone) and value' });
        }

        if (!['email', 'phone'].includes(type)) {
            return res.status(400).json({ success: false, message: 'Type must be "email" or "phone"' });
        }

        // Validate format
        let cleanValue = value.trim();
        if (type === 'email') {
            if (!isValidEmail(cleanValue)) {
                return res.status(400).json({ success: false, message: 'Please enter a valid email address' });
            }
            cleanValue = cleanValue.toLowerCase();
        } else {
            cleanValue = cleanValue.replace(/[\s\-+]/g, '');
            if (cleanValue.startsWith('91') && cleanValue.length === 12) cleanValue = cleanValue.slice(2);
            if (!isValidPhone(cleanValue)) {
                return res.status(400).json({ success: false, message: 'Please enter a valid 10-digit Indian mobile number' });
            }
        }

        // Find or create user
        let user;
        if (type === 'email') {
            user = await User.findOne({ email: cleanValue });
        } else {
            user = await User.findOne({ phone: cleanValue });
        }

        // Check OTP cooldown (prevent spam - 60 seconds cooldown)
        if (user?.otp?.expiresAt) {
            const otpCreated = new Date(user.otp.expiresAt).getTime() - 10 * 60 * 1000; // 10 min expiry
            const cooldownEnd = otpCreated + 60 * 1000; // 60 sec cooldown
            if (Date.now() < cooldownEnd) {
                const waitSec = Math.ceil((cooldownEnd - Date.now()) / 1000);
                return res.status(429).json({
                    success: false,
                    message: `Please wait ${waitSec} seconds before requesting another OTP`
                });
            }
        }

        // Generate OTP
        const otp = generateOTP();
        const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        if (!user) {
            // New user — create account
            const newUserData = {
                name: name || '',
                isVerified: false,
                otp: {
                    code: otp,
                    expiresAt: otpExpiresAt,
                    attempts: 0,
                    sentTo: cleanValue,
                    type
                }
            };
            if (type === 'email') newUserData.email = cleanValue;
            else newUserData.phone = cleanValue;
            user = await User.create(newUserData);
        } else {
            // Existing user — update OTP
            user.otp = { code: otp, expiresAt: otpExpiresAt, attempts: 0, sentTo: cleanValue, type };
            await user.save();
        }

        // Send OTP
        let sendResult;
        if (type === 'email') {
            sendResult = await sendEmailOTP(cleanValue, otp, user.name || 'Valued Customer');
        } else {
            sendResult = await sendSMSOTP(cleanValue, otp);
        }

        // Mask the value for response
        const maskedValue = type === 'email'
            ? cleanValue.replace(/(.{2})(.*)(@.*)/, '$1****$3')
            : cleanValue.replace(/(\d{2})\d{6}(\d{2})/, '$1XXXXXX$2');

        res.json({
            success: true,
            message: `OTP sent successfully to your ${type === 'email' ? 'email' : 'mobile number'}`,
            sentTo: maskedValue,
            isNewUser: !user.isVerified,
            mode: sendResult.mode,
            // DEV ONLY: include OTP in response if in console mode
            ...(sendResult.mode === 'console' && process.env.NODE_ENV !== 'production' ? { devOtp: otp } : {})
        });

    } catch (error) {
        console.error('Send OTP error:', error);
        res.status(500).json({ success: false, message: error.message || 'Failed to send OTP' });
    }
});

// ────────────────────────────────────────────────────────────────────────────
// POST /api/auth/verify-otp
// Body: { type: 'email'|'phone', value, otp, name? }
// ────────────────────────────────────────────────────────────────────────────
router.post('/verify-otp', async (req, res) => {
    try {
        const { type, value, otp, name } = req.body;

        if (!type || !value || !otp) {
            return res.status(400).json({ success: false, message: 'Please provide type, value, and OTP' });
        }

        let cleanValue = value.trim();
        if (type === 'email') {
            cleanValue = cleanValue.toLowerCase();
        } else {
            cleanValue = cleanValue.replace(/[\s\-+]/g, '');
            if (cleanValue.startsWith('91') && cleanValue.length === 12) cleanValue = cleanValue.slice(2);
        }

        // Find user
        let user;
        if (type === 'email') {
            user = await User.findOne({ email: cleanValue });
        } else {
            user = await User.findOne({ phone: cleanValue });
        }

        if (!user) {
            return res.status(404).json({ success: false, message: 'No account found. Please request OTP first.' });
        }

        // Check OTP expiry
        if (user.isOtpExpired()) {
            return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new OTP.' });
        }

        // Increment attempts
        user.otp.attempts = (user.otp.attempts || 0) + 1;

        // Check max attempts
        if (user.otp.attempts > 5) {
            user.otp.code = null; // invalidate
            await user.save();
            return res.status(400).json({ success: false, message: 'Too many failed attempts. Please request a new OTP.' });
        }

        // Verify OTP
        if (user.otp.code !== otp.toString().trim()) {
            await user.save();
            const remaining = 5 - user.otp.attempts;
            return res.status(400).json({
                success: false,
                message: `Incorrect OTP. ${remaining} attempt${remaining !== 1 ? 's' : ''} remaining.`
            });
        }

        // OTP is correct — update user
        const isNewUser = !user.isVerified;
        user.isVerified = true;
        user.otp = { code: null, expiresAt: null, attempts: 0 };
        user.lastLogin = new Date();
        if (name && !user.name) user.name = name;
        await user.save();

        // Generate token
        const token = signToken(user._id, user.role);

        res.json({
            success: true,
            message: isNewUser ? 'Account created and verified successfully! Welcome!' : 'Login successful! Welcome back!',
            isNewUser,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                isVerified: user.isVerified,
                loyaltyPoints: user.loyaltyPoints,
                avatar: user.avatar
            }
        });

    } catch (error) {
        console.error('Verify OTP error:', error);
        res.status(500).json({ success: false, message: 'Verification failed. Please try again.' });
    }
});

// ────────────────────────────────────────────────────────────────────────────
// POST /api/auth/resend-otp
// ────────────────────────────────────────────────────────────────────────────
router.post('/resend-otp', async (req, res) => {
    // Same as send-otp — reuse that logic
    return router.handle({ ...req, url: '/send-otp' }, res);
});

// ────────────────────────────────────────────────────────────────────────────
// GET /api/auth/me  (protected)
// ────────────────────────────────────────────────────────────────────────────
router.get('/me', require('../middleware/auth'), async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-otp -__v');
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        res.json({ success: true, user });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ────────────────────────────────────────────────────────────────────────────
// PUT /api/auth/profile  (protected)
// ────────────────────────────────────────────────────────────────────────────
router.put('/profile', require('../middleware/auth'), async (req, res) => {
    try {
        const { name, address, dateOfBirth, anniversary } = req.body;
        const updates = {};
        if (name) updates.name = name;
        if (address) updates.address = address;
        if (dateOfBirth) updates.dateOfBirth = dateOfBirth;
        if (anniversary) updates.anniversary = anniversary;

        const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true }).select('-otp -__v');
        res.json({ success: true, message: 'Profile updated', user });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Update failed' });
    }
});

// ────────────────────────────────────────────────────────────────────────────
// POST /api/auth/logout
// ────────────────────────────────────────────────────────────────────────────
router.post('/logout', (req, res) => {
    res.json({ success: true, message: 'Logged out successfully' });
});

module.exports = router;
