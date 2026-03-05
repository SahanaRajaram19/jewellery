const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Product = require('../models/Product');
const GoldRate = require('../models/GoldRate');
const auth = require('../middleware/auth');
const { adminOnly } = require('../middleware/auth');

// Multer config for product images
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = 'uploads/products';
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        cb(null, `product-${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`);
    }
});
const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/') || file.originalname.match(/\.(glb|gltf)$/i)) {
            cb(null, true);
        } else {
            cb(new Error('Only images and 3D model files are allowed'));
        }
    }
});

// ─── GET All Products (with filters) ────────────────────────────────────────
router.get('/', async (req, res) => {
    try {
        const {
            category, subcategory, purity, gender, minPrice, maxPrice,
            search, sort, page = 1, limit = 12, featured, newArrival, bestSeller
        } = req.query;

        const filter = { isActive: true };

        if (category) filter.category = category;
        if (subcategory) filter.subcategory = subcategory;
        if (purity) filter.purity = purity;
        if (gender) filter.gender = gender;
        if (featured === 'true') filter.isFeatured = true;
        if (newArrival === 'true') filter.isNewArrival = true;
        if (bestSeller === 'true') filter.isBestSeller = true;

        if (search) {
            filter.$text = { $search: search };
        }

        if (minPrice || maxPrice) {
            filter.basePrice = {};
            if (minPrice) filter.basePrice.$gte = Number(minPrice);
            if (maxPrice) filter.basePrice.$lte = Number(maxPrice);
        }

        let sortOption = { createdAt: -1 };
        if (sort === 'price_asc') sortOption = { basePrice: 1 };
        if (sort === 'price_desc') sortOption = { basePrice: -1 };
        if (sort === 'popular') sortOption = { viewCount: -1 };
        if (sort === 'rating') sortOption = { 'ratings.average': -1 };

        const skip = (Number(page) - 1) * Number(limit);
        const [products, total] = await Promise.all([
            Product.find(filter)
                .sort(sortOption)
                .skip(skip)
                .limit(Number(limit))
                .populate('category', 'name slug'),
            Product.countDocuments(filter)
        ]);

        // Calculate prices with current gold rate
        const latestRate = await GoldRate.findOne().sort({ date: -1 });

        res.json({
            success: true,
            products,
            goldRate: latestRate?.rates || null,
            pagination: {
                total,
                pages: Math.ceil(total / limit),
                page: Number(page),
                limit: Number(limit)
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ─── GET Single Product ──────────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate('category', 'name slug');

        if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

        // Increment view count
        await Product.findByIdAndUpdate(req.params.id, { $inc: { viewCount: 1 } });

        const latestRate = await GoldRate.findOne().sort({ date: -1 });

        res.json({ success: true, product, goldRate: latestRate?.rates || null });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ─── POST Create Product (Admin) ─────────────────────────────────────────────
router.post('/', auth, adminOnly, upload.array('images', 5), async (req, res) => {
    try {
        const data = JSON.parse(req.body.data || '{}');
        if (req.files?.length) {
            data.images = req.files.map((f, i) => ({
                url: `/uploads/products/${f.filename}`,
                alt: data.name || 'Product',
                isPrimary: i === 0
            }));
        }
        const product = await Product.create(data);
        res.status(201).json({ success: true, message: 'Product created successfully', product });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
});

// ─── PUT Update Product (Admin) ──────────────────────────────────────────────
router.put('/:id', auth, adminOnly, upload.array('images', 5), async (req, res) => {
    try {
        const data = JSON.parse(req.body.data || '{}');
        if (req.files?.length) {
            data.images = req.files.map((f, i) => ({
                url: `/uploads/products/${f.filename}`,
                alt: data.name || 'Product',
                isPrimary: i === 0
            }));
        }
        const product = await Product.findByIdAndUpdate(req.params.id, data, { new: true });
        if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
        res.json({ success: true, message: 'Product updated', product });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
});

// ─── DELETE Product (Admin) ──────────────────────────────────────────────────
router.delete('/:id', auth, adminOnly, async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
        if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
        res.json({ success: true, message: 'Product removed' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ─── GET Similar Products ────────────────────────────────────────────────────
router.get('/:id/similar', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

        const similar = await Product.find({
            _id: { $ne: req.params.id },
            category: product.category,
            isActive: true
        }).limit(8).populate('category', 'name');

        res.json({ success: true, products: similar });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

module.exports = router;
