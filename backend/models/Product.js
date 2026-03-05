const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Product name is required'],
        trim: true
    },
    sku: {
        type: String,
        unique: true,
        trim: true
    },
    description: {
        type: String,
        default: ''
    },
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: true
    },
    subcategory: {
        type: String,
        enum: ['gold_coins', 'gold_bar', 'gold_scheme', 'marriage', 'daily_wear', 'necklace', 'bangle', 'earring', 'ring', 'anklet', 'chain', 'bracelet', 'pendant', 'other'],
        default: 'other'
    },
    images: [{
        url: String,
        alt: String,
        isPrimary: { type: Boolean, default: false }
    }],
    model3D: {
        type: String,   // path to .glb or .gltf file
        default: null
    },
    weight: {
        value: { type: Number, required: true },   // in grams
        unit: { type: String, default: 'g' }
    },
    purity: {
        type: String,
        enum: ['24K', '22K', '18K', '14K', '10K'],
        default: '22K'
    },
    makingCharges: {
        type: Number,
        default: 0
    },
    makingChargesType: {
        type: String,
        enum: ['per_gram', 'fixed', 'percentage'],
        default: 'per_gram'
    },
    wastagePercent: {
        type: Number,
        default: 0
    },
    gstPercent: {
        type: Number,
        default: 3   // 3% GST on gold jewellery in India
    },
    basePrice: {
        type: Number,
        default: 0   // calculated from gold rate + making
    },
    discountPercent: {
        type: Number,
        default: 0
    },
    stock: {
        quantity: { type: Number, default: 1 },
        minStock: { type: Number, default: 1 },
        status: {
            type: String,
            enum: ['in_stock', 'out_of_stock', 'made_to_order'],
            default: 'in_stock'
        }
    },
    tags: [String],
    occasion: [{
        type: String,
        enum: ['wedding', 'festival', 'daily', 'party', 'office', 'gifting']
    }],
    gender: {
        type: String,
        enum: ['women', 'men', 'kids', 'unisex'],
        default: 'women'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    isFeatured: {
        type: Boolean,
        default: false
    },
    isNewArrival: {
        type: Boolean,
        default: false
    },
    isBestSeller: {
        type: Boolean,
        default: false
    },
    viewCount: {
        type: Number,
        default: 0
    },
    wishlistCount: {
        type: Number,
        default: 0
    },
    soldCount: {
        type: Number,
        default: 0
    },
    ratings: {
        average: { type: Number, default: 0 },
        count: { type: Number, default: 0 }
    }
}, { timestamps: true });

// Auto-generate SKU
productSchema.pre('save', async function (next) {
    if (!this.sku) {
        const count = await mongoose.model('Product').countDocuments();
        this.sku = `SSJ-${Date.now()}-${count + 1}`;
    }
    next();
});

// Indexes for search
productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ category: 1, subcategory: 1 });
productSchema.index({ purity: 1 });
productSchema.index({ isFeatured: 1 });

module.exports = mongoose.model('Product', productSchema);
