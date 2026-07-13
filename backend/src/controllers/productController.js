const Product = require('../models/Product');
const User = require('../models/User');
const { catchAsync } = require('../middleware/validate');
const { AppError } = require('../middleware/errorHandler');

// GET /api/products
// Supports: search (q), category, brand, gender, color, size, minPrice, maxPrice,
// tag (new-arrival/best-seller), sort (rating/price-asc/price-desc/newest), page, limit
exports.getProducts = catchAsync(async (req, res) => {
  const {
    q,
    category,
    brand,
    gender,
    color,
    size,
    minPrice,
    maxPrice,
    tag,
    sort,
    page = 1,
    limit = 20,
  } = req.query;

  const filter = { isActive: true };

  if (q) filter.$text = { $search: q };
  if (category) filter.category = category;
  if (gender) filter.gender = gender;
  if (brand) filter.brand = { $in: brand.split(',') };
  if (color) filter['variants.color'] = { $in: color.split(',') };
  if (size) filter['variants.size'] = { $in: size.split(',') };
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  if (tag === 'new-arrival') filter.isNewArrival = true;
  if (tag === 'best-seller') filter.isBestSeller = true;
  if (tag === 'featured') filter.isFeatured = true;

  let sortOption = { createdAt: -1 };
  if (sort === 'rating') sortOption = { ratingAverage: -1 };
  if (sort === 'price-asc') sortOption = { price: 1 };
  if (sort === 'price-desc') sortOption = { price: -1 };
  if (sort === 'newest') sortOption = { createdAt: -1 };
  if (sort === 'popular') sortOption = { purchaseCount: -1 };

  const skip = (Number(page) - 1) * Number(limit);

  const [products, total] = await Promise.all([
    Product.find(filter)
      .select('-reviews')
      .populate('category', 'name slug')
      .sort(sortOption)
      .skip(skip)
      .limit(Number(limit)),
    Product.countDocuments(filter),
  ]);

  // Track search history for the recommendation engine (best-effort, non-blocking)
  if (q && req.user) {
    User.findByIdAndUpdate(req.user.id, {
      $push: { searchHistory: { $each: [{ query: q }], $slice: -50 } },
    }).exec();
  }

  res.status(200).json({
    status: 'success',
    results: products.length,
    total,
    page: Number(page),
    totalPages: Math.ceil(total / Number(limit)),
    data: { products },
  });
});

exports.getProduct = catchAsync(async (req, res, next) => {
  const product = await Product.findOne({ slug: req.params.slug })
    .populate('category', 'name slug')
    .populate('reviews.user', 'name avatar');

  if (!product) return next(new AppError('Product not found.', 404));

  // Fire-and-forget view tracking
  Product.findByIdAndUpdate(product._id, { $inc: { viewCount: 1 } }).exec();

  if (req.user) {
    User.findByIdAndUpdate(req.user.id, {
      $push: {
        recentlyViewed: { $each: [{ product: product._id }], $slice: -30, $position: 0 },
      },
    }).exec();
  }

  // "Customers also viewed" / similar products: same category & gender, excluding self
  const similarProducts = await Product.find({
    _id: { $ne: product._id },
    category: product.category,
    gender: product.gender,
    isActive: true,
  })
    .select('-reviews')
    .limit(8);

  res.status(200).json({ status: 'success', data: { product, similarProducts } });
});

exports.createProductReview = catchAsync(async (req, res, next) => {
  const { rating, title, comment } = req.body;
  const product = await Product.findById(req.params.id);
  if (!product) return next(new AppError('Product not found.', 404));

  const alreadyReviewed = product.reviews.find((r) => r.user.toString() === req.user.id);
  if (alreadyReviewed) {
    return next(new AppError('You have already reviewed this product.', 400));
  }

  product.reviews.push({ user: req.user.id, rating, title, comment });
  product.recalculateRating();
  await product.save();

  res.status(201).json({ status: 'success', message: 'Review added.' });
});

exports.deleteProductReview = catchAsync(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) return next(new AppError('Product not found.', 404));

  const review = product.reviews.id(req.params.reviewId);
  if (!review) return next(new AppError('Review not found.', 404));

  if (review.user.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('You can only delete your own reviews.', 403));
  }

  review.deleteOne();
  product.recalculateRating();
  await product.save();

  res.status(200).json({ status: 'success', message: 'Review deleted.' });
});

// GET /api/products/recommendations - personalized homepage feed
exports.getRecommendations = catchAsync(async (req, res) => {
  if (!req.user) {
    // Anonymous fallback: trending/best sellers
    const trending = await Product.find({ isActive: true })
      .select('-reviews')
      .sort({ purchaseCount: -1, viewCount: -1 })
      .limit(12);
    return res.status(200).json({ status: 'success', data: { recommendations: trending, basis: 'trending' } });
  }

  const user = await User.findById(req.user.id)
    .populate('recentlyViewed.product', 'category brand gender')
    .populate('wishlist', 'category brand');

  // Derive signal: most frequent brands/categories from recent views, wishlist, search history
  const brandCounts = {};
  const categoryCounts = {};

  user.recentlyViewed.forEach((rv) => {
    if (!rv.product) return;
    brandCounts[rv.product.brand] = (brandCounts[rv.product.brand] || 0) + 2;
    if (rv.product.category) {
      categoryCounts[rv.product.category.toString()] =
        (categoryCounts[rv.product.category.toString()] || 0) + 2;
    }
  });

  user.wishlist.forEach((p) => {
    brandCounts[p.brand] = (brandCounts[p.brand] || 0) + 3;
    if (p.category) categoryCounts[p.category.toString()] = (categoryCounts[p.category.toString()] || 0) + 3;
  });

  user.searchHistory.forEach((s) => {
    const words = s.query.toLowerCase().split(/\s+/);
    words.forEach((w) => {
      if (w.length > 2) brandCounts[w] = (brandCounts[w] || 0) + 1;
    });
  });

  const topBrands = Object.entries(brandCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([brand]) => brand);
  const topCategories = Object.keys(categoryCounts)
    .sort((a, b) => categoryCounts[b] - categoryCounts[a])
    .slice(0, 5);

  const orConditions = [];
  if (topBrands.length) orConditions.push({ brand: { $regex: topBrands.join('|'), $options: 'i' } });
  if (topCategories.length) orConditions.push({ category: { $in: topCategories } });

  let recommendations = [];
  if (orConditions.length) {
    recommendations = await Product.find({ isActive: true, $or: orConditions })
      .select('-reviews')
      .sort({ ratingAverage: -1 })
      .limit(16);
  }

  // Backfill with trending items if not enough personalized results
  if (recommendations.length < 12) {
    const excludeIds = recommendations.map((p) => p._id);
    const filler = await Product.find({ isActive: true, _id: { $nin: excludeIds } })
      .select('-reviews')
      .sort({ purchaseCount: -1 })
      .limit(16 - recommendations.length);
    recommendations = recommendations.concat(filler);
  }

  res.status(200).json({
    status: 'success',
    data: {
      recommendations,
      basis: { topBrands, topCategories },
    },
  });
});

exports.getRecentlyViewed = catchAsync(async (req, res) => {
  const user = await User.findById(req.user.id).populate({
    path: 'recentlyViewed.product',
    select: '-reviews',
    match: { isActive: true },
  });

  const products = user.recentlyViewed.filter((rv) => rv.product).map((rv) => rv.product);

  res.status(200).json({ status: 'success', data: { products } });
});

// "Frequently bought together" - naive co-occurrence based on orders (simplified: same category)
exports.getFrequentlyBoughtTogether = catchAsync(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) return next(new AppError('Product not found.', 404));

  const suggestions = await Product.find({
    _id: { $ne: product._id },
    category: product.category,
    isActive: true,
  })
    .select('-reviews')
    .sort({ purchaseCount: -1 })
    .limit(4);

  res.status(200).json({ status: 'success', data: { suggestions } });
});
