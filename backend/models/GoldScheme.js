const mongoose = require('mongoose');

const goldSchemeSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    description: String,
    duration: {
        type: Number,   // months
        required: true
    },
    monthlyAmount: {
        type: Number,
        required: true
    },
    bonusMonth: {
        type: Number,
        default: 1   // e.g., pay 11 months, get 1 free (total 12)
    },
    isActive: {
        type: Boolean,
        default: true
    },
    enrollments: [{
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        enrolledAt: { type: Date, default: Date.now },
        startDate: Date,
        endDate: Date,
        payments: [{
            month: Number,
            amount: Number,
            paidAt: Date,
            paymentMode: String,
            receiptNo: String
        }],
        totalPaid: { type: Number, default: 0 },
        status: {
            type: String,
            enum: ['active', 'completed', 'cancelled'],
            default: 'active'
        },
        redeemed: { type: Boolean, default: false },
        redeemedAt: Date,
        redemptionNote: String
    }]
}, { timestamps: true });

module.exports = mongoose.model('GoldScheme', goldSchemeSchema);
