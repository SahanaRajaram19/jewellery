const express = require('express');
const router = express.Router();
const GoldRate = require('../models/GoldRate');
const auth = require('../middleware/auth');
const { adminOnly } = require('../middleware/auth');

// ─── GET Latest Gold Rate ─────────────────────────────────────────────────── 
router.get('/latest', async (req, res) => {
    try {
        const rate = await GoldRate.findOne().sort({ date: -1 });
        if (!rate) {
            // Return default rates if none set
            return res.json({
                success: true,
                rate: {
                    rates: { '24K': 6800, '22K': 6233, '18K': 5100 },
                    silverRate: 85,
                    date: new Date(),
                    source: 'default'
                }
            });
        }
        res.json({ success: true, rate });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ─── GET Historical Gold Rates (30 days) ────────────────────────────────────
router.get('/history', async (req, res) => {
    try {
        const days = Number(req.query.days) || 30;
        const from = new Date();
        from.setDate(from.getDate() - days);

        const rates = await GoldRate.find({ date: { $gte: from } })
            .sort({ date: 1 })
            .select('date rates silverRate');

        res.json({ success: true, rates });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ─── POST Update Gold Rate (Admin) ──────────────────────────────────────────
router.post('/', auth, adminOnly, async (req, res) => {
    try {
        const { '24K': r24, '22K': r22, '18K': r18, '14K': r14, silverRate } = req.body;

        if (!r24 || !r22 || !r18) {
            return res.status(400).json({ success: false, message: '24K, 22K, and 18K rates are required' });
        }

        const rate = await GoldRate.create({
            rates: { '24K': Number(r24), '22K': Number(r22), '18K': Number(r18), '14K': Number(r14 || 0) },
            silverRate: Number(silverRate || 0),
            updatedBy: req.user.id,
            source: 'admin'
        });

        res.status(201).json({ success: true, message: 'Gold rate updated', rate });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

module.exports = router;
