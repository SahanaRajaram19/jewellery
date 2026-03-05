const mongoose = require('mongoose');

const goldRateSchema = new mongoose.Schema({
    date: {
        type: Date,
        default: Date.now
    },
    rates: {
        '24K': { type: Number, required: true },  // per gram
        '22K': { type: Number, required: true },
        '18K': { type: Number, required: true },
        '14K': { type: Number, default: 0 }
    },
    silverRate: {
        type: Number,
        default: 0
    },
    source: {
        type: String,
        default: 'manual'
    },
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, { timestamps: true });

// Keep only last 365 days of rates
goldRateSchema.index({ date: -1 });

module.exports = mongoose.model('GoldRate', goldRateSchema);
