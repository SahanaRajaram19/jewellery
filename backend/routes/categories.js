const express = require('express');
const router = express.Router();
const Category = require('../models/Category');
const auth = require('../middleware/auth');
const { adminOnly } = require('../middleware/auth');

router.get('/', async (req, res) => {
    try {
        const categories = await Category.find({ isActive: true }).sort({ sortOrder: 1 });
        res.json({ success: true, categories });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

router.post('/', auth, adminOnly, async (req, res) => {
    try {
        const { name, description, image, icon, sortOrder } = req.body;
        const slug = name.toLowerCase().replace(/\s+/g, '-');
        const category = await Category.create({ name, slug, description, image, icon, sortOrder });
        res.status(201).json({ success: true, category });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
});

router.put('/:id', auth, adminOnly, async (req, res) => {
    try {
        const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json({ success: true, category });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
});

router.delete('/:id', auth, adminOnly, async (req, res) => {
    try {
        await Category.findByIdAndUpdate(req.params.id, { isActive: false });
        res.json({ success: true, message: 'Category removed' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

module.exports = router;
