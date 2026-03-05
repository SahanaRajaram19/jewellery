const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    name: String,
    image: String,
    weight: Number,
    purity: String,
    quantity: {
        type: Number,
        default: 1
    },
    goldRateAtPurchase: Number,
    makingCharges: Number,
    gstAmount: Number,
    price: Number,  // final price per unit
    totalPrice: Number
});

const orderSchema = new mongoose.Schema({
    orderNumber: {
        type: String,
        unique: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    items: [orderItemSchema],
    shippingAddress: {
        name: String,
        phone: String,
        street: String,
        city: String,
        state: String,
        pincode: String,
        country: { type: String, default: 'India' }
    },
    subtotal: Number,
    makingChargesTotal: Number,
    gstTotal: Number,
    discountAmount: { type: Number, default: 0 },
    deliveryCharge: { type: Number, default: 0 },
    totalAmount: Number,
    paymentMethod: {
        type: String,
        enum: ['cod', 'upi', 'card', 'netbanking', 'emi', 'store_pickup'],
        default: 'store_pickup'
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'failed', 'refunded'],
        default: 'pending'
    },
    paymentId: String,
    orderStatus: {
        type: String,
        enum: ['placed', 'confirmed', 'processing', 'ready', 'dispatched', 'delivered', 'cancelled', 'returned'],
        default: 'placed'
    },
    statusHistory: [{
        status: String,
        note: String,
        updatedAt: { type: Date, default: Date.now },
        updatedBy: String
    }],
    isCustomOrder: {
        type: Boolean,
        default: false
    },
    customOrderNote: String,
    estimatedDelivery: Date,
    deliveredAt: Date,
    invoiceUrl: String,
    notes: String
}, { timestamps: true });

// Auto-generate order number
orderSchema.pre('save', async function (next) {
    if (!this.orderNumber) {
        const date = new Date();
        const count = await mongoose.model('Order').countDocuments();
        this.orderNumber = `SSJ-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}-${String(count + 1).padStart(4, '0')}`;
    }
    next();
});

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ orderStatus: 1 });

module.exports = mongoose.model('Order', orderSchema);
