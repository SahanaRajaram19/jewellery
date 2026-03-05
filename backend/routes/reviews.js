const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const Product = require('../models/Product');
const auth = require('../middleware/auth');
const { adminOnly } = require('../middleware/auth');

// ─── GET Reviews for a Product ────────────────────────────────────────────────
router.get('/product/:productId', async (req, res) => {
    try {
        const reviews = await Review.find({ product: req.params.productId, isApproved: true })
            .populate('user', 'name avatar')
            .sort({ createdAt: -1 });
        res.json({ success: true, reviews });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ─── POST Add Review ──────────────────────────────────────────────────────────
router.post('/', auth, async (req, res) => {
    try {
        const { product, rating, title, comment } = req.body;
        const review = await Review.create({ product, user: req.user.id, rating, title, comment });

        // Update product ratings
        const reviews = await Review.find({ product, isApproved: true });
        const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / (reviews.length || 1);
        await Product.findByIdAndUpdate(product, {
            'ratings.average': avg.toFixed(1),
            'ratings.count': reviews.length
        });

        res.status(201).json({ success: true, message: 'Review submitted for approval', review });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
});

// ─── PUT Approve Review (Admin) ───────────────────────────────────────────────
router.put('/:id/approve', auth, adminOnly, async (req, res) => {
    try {
        const review = await Review.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true });
        res.json({ success: true, message: 'Review approved', review });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ─── GET All Pending Reviews (Admin) ─────────────────────────────────────────
router.get('/pending', auth, adminOnly, async (req, res) => {
    try {
        const reviews = await Review.find({ isApproved: false })
            .populate('user', 'name email')
            .populate('product', 'name');
        res.json({ success: true, reviews });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

module.exports = router;
