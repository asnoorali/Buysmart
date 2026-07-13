const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: String,
    discountType: { type: String, enum: ['percentage', 'fixed'], required: true },
    discountValue: { type: Number, required: true, min: 0 },
    minPurchaseAmount: { type: Number, default: 0 },
    maxDiscountAmount: Number,
    usageLimit: { type: Number, default: null }, // null = unlimited
    usedCount: { type: Number, default: 0 },
    validFrom: { type: Date, default: Date.now },
    validUntil: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

couponSchema.methods.isValid = function (cartTotal) {
  const now = new Date();
  if (!this.isActive) return { valid: false, reason: 'Coupon is not active' };
  if (now < this.validFrom || now > this.validUntil)
    return { valid: false, reason: 'Coupon has expired or is not yet active' };
  if (this.usageLimit !== null && this.usedCount >= this.usageLimit)
    return { valid: false, reason: 'Coupon usage limit reached' };
  if (cartTotal < this.minPurchaseAmount)
    return { valid: false, reason: `Minimum purchase of $${this.minPurchaseAmount} required` };
  return { valid: true };
};

module.exports = mongoose.model('Coupon', couponSchema);
