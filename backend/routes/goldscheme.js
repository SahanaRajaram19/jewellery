const express = require('express');
const router = express.Router();
const GoldScheme = require('../models/GoldScheme');
const auth = require('../middleware/auth');
const { adminOnly } = require('../middleware/auth');

// ─── GET All Schemes ──────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
    try {
        const schemes = await GoldScheme.find({ isActive: true }).select('-enrollments');
        res.json({ success: true, schemes });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ─── POST Enroll in Scheme ────────────────────────────────────────────────────
router.post('/:id/enroll', auth, async (req, res) => {
    try {
        const scheme = await GoldScheme.findById(req.params.id);
        if (!scheme) return res.status(404).json({ success: false, message: 'Scheme not found' });

        const alreadyEnrolled = scheme.enrollments.find(
            e => e.user.toString() === req.user.id && e.status === 'active'
        );
        if (alreadyEnrolled) {
            return res.status(400).json({ success: false, message: 'You are already enrolled in this scheme' });
        }

        const startDate = new Date();
        const endDate = new Date();
        endDate.setMonth(endDate.getMonth() + scheme.duration);

        scheme.enrollments.push({
            user: req.user.id,
            startDate,
            endDate,
            status: 'active'
        });

        await scheme.save();
        res.json({ success: true, message: `Successfully enrolled in ${scheme.name}!` });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ─── GET My Enrollments ───────────────────────────────────────────────────────
router.get('/my', auth, async (req, res) => {
    try {
        const schemes = await GoldScheme.find({ 'enrollments.user': req.user.id })
            .select('name duration monthlyAmount enrollments.$');
        res.json({ success: true, schemes });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ─── POST Create Scheme (Admin) ───────────────────────────────────────────────
router.post('/', auth, adminOnly, async (req, res) => {
    try {
        const scheme = await GoldScheme.create(req.body);
        res.status(201).json({ success: true, scheme });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
});

// ─── PUT Record Payment (Admin) ───────────────────────────────────────────────
router.put('/:schemeId/payment/:userId', auth, adminOnly, async (req, res) => {
    try {
        const { month, amount, paymentMode, receiptNo } = req.body;
        const scheme = await GoldScheme.findById(req.params.schemeId);
        if (!scheme) return res.status(404).json({ success: false, message: 'Scheme not found' });

        const enrollment = scheme.enrollments.find(e => e.user.toString() === req.params.userId);
        if (!enrollment) return res.status(404).json({ success: false, message: 'Enrollment not found' });

        enrollment.payments.push({ month, amount, paidAt: new Date(), paymentMode, receiptNo });
        enrollment.totalPaid += Number(amount);
        await scheme.save();

        res.json({ success: true, message: 'Payment recorded' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

module.exports = router;
