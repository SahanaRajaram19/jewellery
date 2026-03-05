const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const GoldRate = require('../models/GoldRate');
const GoldScheme = require('../models/GoldScheme');
const Review = require('../models/Review');
const auth = require('../middleware/auth');
const { adminOnly } = require('../middleware/auth');

// All admin routes require auth + adminOnly
router.use(auth, adminOnly);

// ─── GET Dashboard Stats ──────────────────────────────────────────────────────
router.get('/dashboard', async (req, res) => {
    try {
        const today = new Date();
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const startOfLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        const endOfLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);

        const [
            totalProducts,
            totalCustomers,
            totalOrders,
            thisMonthOrders,
            lastMonthOrders,
            pendingOrders,
            revenueThisMonth,
            revenueLastMonth,
            pendingReviews,
            topProducts,
            ordersByStatus,
            recentOrders,
            monthlyRevenue
        ] = await Promise.all([
            Product.countDocuments({ isActive: true }),
            User.countDocuments({ role: 'customer' }),
            Order.countDocuments(),
            Order.countDocuments({ createdAt: { $gte: startOfMonth } }),
            Order.countDocuments({ createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth } }),
            Order.countDocuments({ orderStatus: { $in: ['placed', 'confirmed', 'processing'] } }),
            Order.aggregate([
                { $match: { createdAt: { $gte: startOfMonth }, paymentStatus: 'paid' } },
                { $group: { _id: null, total: { $sum: '$totalAmount' } } }
            ]),
            Order.aggregate([
                { $match: { createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth }, paymentStatus: 'paid' } },
                { $group: { _id: null, total: { $sum: '$totalAmount' } } }
            ]),
            Review.countDocuments({ isApproved: false }),
            Product.find({ isActive: true }).sort({ soldCount: -1 }).limit(5).select('name soldCount images ratings'),
            Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }]),
            Order.find().sort({ createdAt: -1 }).limit(10).populate('user', 'name phone').select('orderNumber totalAmount orderStatus createdAt'),
            Order.aggregate([
                {
                    $group: {
                        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
                        revenue: { $sum: '$totalAmount' },
                        orders: { $sum: 1 }
                    }
                },
                { $sort: { '_id.year': 1, '_id.month': 1 } },
                { $limit: 12 }
            ])
        ]);

        const thisMonthRevenue = revenueThisMonth[0]?.total || 0;
        const lastMonthRevenue = revenueLastMonth[0]?.total || 0;
        const revenueGrowth = lastMonthRevenue > 0
            ? (((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100).toFixed(1)
            : 0;

        res.json({
            success: true,
            stats: {
                totalProducts,
                totalCustomers,
                totalOrders,
                pendingOrders,
                thisMonthOrders,
                lastMonthOrders,
                revenueThisMonth: thisMonthRevenue,
                revenueLastMonth: lastMonthRevenue,
                revenueGrowth: Number(revenueGrowth),
                pendingReviews
            },
            topProducts,
            ordersByStatus,
            recentOrders,
            monthlyRevenue
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ─── GET All Customers ───────────────────────────────────────────────────────
router.get('/customers', async (req, res) => {
    try {
        const { page = 1, limit = 20, search } = req.query;
        const filter = { role: 'customer' };
        if (search) {
            filter.$or = [
                { name: new RegExp(search, 'i') },
                { email: new RegExp(search, 'i') },
                { phone: new RegExp(search, 'i') }
            ];
        }

        const [customers, total] = await Promise.all([
            User.find(filter)
                .select('-otp -__v')
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(Number(limit)),
            User.countDocuments(filter)
        ]);

        res.json({ success: true, customers, total, pages: Math.ceil(total / limit) });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ─── GET Customer Details ────────────────────────────────────────────────────
router.get('/customers/:id', async (req, res) => {
    try {
        const [customer, orders] = await Promise.all([
            User.findById(req.params.id).select('-otp'),
            Order.find({ user: req.params.id }).sort({ createdAt: -1 }).limit(10)
        ]);
        if (!customer) return res.status(404).json({ success: false, message: 'Customer not found' });
        res.json({ success: true, customer, orders });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ─── PUT Toggle Customer Status ──────────────────────────────────────────────
router.put('/customers/:id/toggle', async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ success: false, message: 'Customer not found' });
        user.isActive = !user.isActive;
        await user.save();
        res.json({ success: true, message: `Customer ${user.isActive ? 'activated' : 'deactivated'}`, isActive: user.isActive });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ─── GET Sales Report ─────────────────────────────────────────────────────────
router.get('/reports/sales', async (req, res) => {
    try {
        const { period = 'monthly' } = req.query;

        let groupBy;
        if (period === 'daily') {
            groupBy = { year: { $year: '$createdAt' }, month: { $month: '$createdAt' }, day: { $dayOfMonth: '$createdAt' } };
        } else if (period === 'weekly') {
            groupBy = { year: { $year: '$createdAt' }, week: { $week: '$createdAt' } };
        } else {
            groupBy = { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } };
        }

        const salesData = await Order.aggregate([
            { $match: { orderStatus: { $ne: 'cancelled' } } },
            {
                $group: {
                    _id: groupBy,
                    revenue: { $sum: '$totalAmount' },
                    orders: { $sum: 1 },
                    avgOrderValue: { $avg: '$totalAmount' }
                }
            },
            { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
            { $limit: 50 }
        ]);

        // Category-wise sales
        const categorySales = await Order.aggregate([
            { $unwind: '$items' },
            { $lookup: { from: 'products', localField: 'items.product', foreignField: '_id', as: 'product' } },
            { $unwind: { path: '$product', preserveNullAndEmpty: true } },
            { $lookup: { from: 'categories', localField: 'product.category', foreignField: '_id', as: 'category' } },
            { $unwind: { path: '$category', preserveNullAndEmpty: true } },
            { $group: { _id: '$category.name', revenue: { $sum: '$items.totalPrice' }, count: { $sum: '$items.quantity' } } },
            { $sort: { revenue: -1 } }
        ]);

        res.json({ success: true, salesData, categorySales });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

module.exports = router;
