const express = require('express');
const router = express.Router();
const Wishlist = require('../models/Wishlist');
const auth = require('../middleware/auth');

// ─── GET My Wishlist ──────────────────────────────────────────────────────────
router.get('/', auth, async (req, res) => {
    try {
        const wishlist = await Wishlist.findOne({ user: req.user.id })
            .populate({ path: 'items.product', select: 'name images basePrice weight purity stock ratings' });
        res.json({ success: true, wishlist: wishlist || { items: [] } });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ─── POST Toggle Wishlist ────────────────────────────────────────────────────
router.post('/toggle/:productId', auth, async (req, res) => {
    try {
        let wishlist = await Wishlist.findOne({ user: req.user.id });

        if (!wishlist) {
            wishlist = new Wishlist({ user: req.user.id, items: [] });
        }

        const idx = wishlist.items.findIndex(i => i.product.toString() === req.params.productId);

        let action;
        if (idx > -1) {
            wishlist.items.splice(idx, 1);
            action = 'removed';
        } else {
            wishlist.items.push({ product: req.params.productId });
            action = 'added';
        }

        await wishlist.save();
        res.json({ success: true, action, message: `Product ${action} ${action === 'added' ? 'to' : 'from'} wishlist` });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ─── DELETE Clear Wishlist ───────────────────────────────────────────────────
router.delete('/clear', auth, async (req, res) => {
    try {
        await Wishlist.findOneAndUpdate({ user: req.user.id }, { items: [] });
        res.json({ success: true, message: 'Wishlist cleared' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

module.exports = router;
