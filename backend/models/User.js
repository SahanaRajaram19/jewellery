const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        trim: true,
        default: ''
    },
    email: {
        type: String,
        lowercase: true,
        trim: true,
        sparse: true,
        unique: true
    },
    phone: {
        type: String,
        trim: true,
        sparse: true,
        unique: true
    },
    role: {
        type: String,
        enum: ['customer', 'admin'],
        default: 'customer'
    },
    avatar: {
        type: String,
        default: ''
    },
    address: {
        street: String,
        city: String,
        state: String,
        pincode: String,
        country: { type: String, default: 'India' }
    },
    dateOfBirth: Date,
    anniversary: Date,
    isVerified: {
        type: Boolean,
        default: false
    },
    isActive: {
        type: Boolean,
        default: true
    },
    goldSchemeEnrolled: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'GoldScheme'
    }],
    totalPurchases: {
        type: Number,
        default: 0
    },
    loyaltyPoints: {
        type: Number,
        default: 0
    },
    otp: {
        code: String,
        expiresAt: Date,
        attempts: { type: Number, default: 0 },
        sentTo: String,    // email or phone
        type: String       // 'email' or 'phone'
    },
    lastLogin: Date,
    createdAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

// Index for fast lookups
userSchema.index({ email: 1 });
userSchema.index({ phone: 1 });

// Virtual: mask phone for display
userSchema.virtual('maskedPhone').get(function () {
    if (!this.phone) return '';
    return this.phone.replace(/(\d{2})\d{6}(\d{2})/, '$1XXXXXX$2');
});

// Method to check if OTP is expired
userSchema.methods.isOtpExpired = function () {
    return !this.otp?.expiresAt || new Date() > this.otp.expiresAt;
};

// Method to check if OTP matches
userSchema.methods.verifyOtp = function (code) {
    if (this.isOtpExpired()) return false;
    if (this.otp?.attempts >= 5) return false;
    return this.otp?.code === code;
};

module.exports = mongoose.model('User', userSchema);
