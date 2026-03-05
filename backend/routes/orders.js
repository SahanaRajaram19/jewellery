const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const GoldRate = require('../models/GoldRate');
const auth = require('../middleware/auth');
const { adminOnly } = require('../middleware/auth');

// ─── POST Place Order (Customer) ─────────────────────────────────────────────
router.post('/', auth, async (req, res) => {
    try {
        const { items, shippingAddress, paymentMethod, notes } = req.body;

        if (!items || !items.length) {
            return res.status(400).json({ success: false, message: 'No items in order' });
        }

        // Get current gold rate
        const goldRateDoc = await GoldRate.findOne().sort({ date: -1 });
        const goldRates = goldRateDoc?.rates || { '24K': 6800, '22K': 6233, '18K': 5100 };

        // Process order items
        let subtotal = 0;
        const processedItems = [];

        for (const item of items) {
            const product = await Product.findById(item.productId);
            if (!product) continue;

            const goldRate = goldRates[product.purity] || goldRates['22K'];
            const goldValue = product.weight.value * goldRate;

            let makingCharges = 0;
            if (product.makingChargesType === 'per_gram') {
                makingCharges = product.weight.value * product.makingCharges;
            } else if (product.makingChargesType === 'fixed') {
                makingCharges = product.makingCharges;
            } else {
                makingCharges = goldValue * (product.makingCharges / 100);
            }

            const priceBeforeGst = goldValue + makingCharges;
            const gstAmount = priceBeforeGst * (product.gstPercent / 100);
            const unitPrice = priceBeforeGst + gstAmount;
            const qty = item.quantity || 1;

            processedItems.push({
                product: product._id,
                name: product.name,
                image: product.images?.[0]?.url || '',
                weight: product.weight.value,
                purity: product.purity,
                quantity: qty,
                goldRateAtPurchase: goldRate,
                makingCharges,
                gstAmount,
                price: unitPrice,
                totalPrice: unitPrice * qty
            });

            subtotal += unitPrice * qty;

            // Update product sold count & stock
            await Product.findByIdAndUpdate(product._id, {
                $inc: { soldCount: qty, 'stock.quantity': -qty }
            });
        }

        const order = await Order.create({
            user: req.user.id,
            items: processedItems,
            shippingAddress,
            subtotal,
            totalAmount: subtotal,
            paymentMethod: paymentMethod || 'store_pickup',
            notes,
            statusHistory: [{ status: 'placed', note: 'Order placed successfully', updatedBy: 'system' }]
        });

        // Add loyalty points (1 point per ₹100)
        const points = Math.floor(subtotal / 100);
        await User.findByIdAndUpdate(req.user.id, {
            $inc: { loyaltyPoints: points, totalPurchases: subtotal }
        });

        const populatedOrder = await Order.findById(order._id).populate('items.product', 'name images');

        res.status(201).json({
            success: true,
            message: 'Order placed successfully!',
            order: populatedOrder,
            loyaltyPointsEarned: points
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ─── GET My Orders (Customer) ────────────────────────────────────────────────
router.get('/my', auth, async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user.id })
            .sort({ createdAt: -1 })
            .populate('items.product', 'name images sku');
        res.json({ success: true, orders });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ─── GET All Orders (Admin) ──────────────────────────────────────────────────
router.get('/', auth, adminOnly, async (req, res) => {
    try {
        const { status, page = 1, limit = 20 } = req.query;
        const filter = {};
        if (status) filter.orderStatus = status;

        const [orders, total] = await Promise.all([
            Order.find(filter)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(Number(limit))
                .populate('user', 'name email phone')
                .populate('items.product', 'name'),
            Order.countDocuments(filter)
        ]);

        res.json({ success: true, orders, total, pages: Math.ceil(total / limit) });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ─── PUT Update Order Status (Admin) ────────────────────────────────────────
router.put('/:id/status', auth, adminOnly, async (req, res) => {
    try {
        const { status, note } = req.body;
        const order = await Order.findByIdAndUpdate(
            req.params.id,
            {
                orderStatus: status,
                $push: { statusHistory: { status, note: note || '', updatedBy: req.user.name } }
            },
            { new: true }
        );
        if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
        res.json({ success: true, message: 'Order status updated', order });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ─── GET Single Order ────────────────────────────────────────────────────────
router.get('/:id', auth, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('user', 'name email phone')
            .populate('items.product', 'name images');

        if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

        // Customers can only see their own orders
        if (req.user.role !== 'admin' && order.user._id.toString() !== req.user.id.toString()) {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }

        res.json({ success: true, order });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

module.exports = router;
