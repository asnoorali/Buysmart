const mongoose = require('mongoose');
const slugify = require('slugify');

const variantSchema = new mongoose.Schema(
  {
    size: { type: String, required: true }, // S, M, L, XL, XXL, or numeric
    color: { type: String, required: true },
    colorHex: String,
    stock: { type: Number, required: true, default: 0, min: 0 },
    sku: { type: String, required: true },
  },
  { _id: true }
);

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: String,
    comment: { type: String, required: true },
    verifiedPurchase: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, unique: true },
    description: { type: String, required: true },
    brand: { type: String, required: true, index: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    gender: { type: String, enum: ['men', 'women', 'unisex', 'kids'], required: true },

    images: [{ type: String, required: true }], // Cloudinary/S3 URLs
    videos: [String],

    price: { type: Number, required: true, min: 0 },
    discountPercent: { type: Number, default: 0, min: 0, max: 90 },

    material: String,
    pattern: String,

    variants: [variantSchema], // size/color/stock combinations
    totalStock: { type: Number, default: 0 },

    tags: [String], // e.g. 'new-arrival', 'best-seller', 'trending'
    isNewArrival: { type: Boolean, default: true },
    isBestSeller: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },

    ratingAverage: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0 },
    reviews: [reviewSchema],

    viewCount: { type: Number, default: 0 },
    purchaseCount: { type: Number, default: 0 },

    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', brand: 'text', description: 'text', tags: 'text' });
productSchema.index({ price: 1 });
productSchema.index({ gender: 1, category: 1 });

productSchema.virtual('discountedPrice').get(function () {
  if (!this.discountPercent) return this.price;
  return Math.round(this.price * (1 - this.discountPercent / 100) * 100) / 100;
});

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

productSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true }) + '-' + Date.now().toString(36);
  }
  if (this.isModified('variants')) {
    this.totalStock = this.variants.reduce((sum, v) => sum + v.stock, 0);
  }
  next();
});

productSchema.methods.recalculateRating = function () {
  if (this.reviews.length === 0) {
    this.ratingAverage = 0;
    this.ratingCount = 0;
    return;
  }
  const total = this.reviews.reduce((sum, r) => sum + r.rating, 0);
  this.ratingAverage = Math.round((total / this.reviews.length) * 10) / 10;
  this.ratingCount = this.reviews.length;
};

module.exports = mongoose.model('Product', productSchema);
