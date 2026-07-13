const Product = require('../models/Product');
const User = require('../models/User');
const Order = require('../models/Order');
const { catchAsync } = require('../middleware/validate');
const { AppError } = require('../middleware/errorHandler');
const { uploadBufferToCloudinary } = require('../utils/upload');

// ---- Product management ----

exports.createProduct = catchAsync(async (req, res) => {
  let images = [];
  if (req.files?.length) {
    images = await Promise.all(req.files.map((f) => uploadBufferToCloudinary(f.buffer, 'products')));
  } else if (req.body.images) {
    images = Array.isArray(req.body.images) ? req.body.images : [req.body.images];
  }

  const variants = typeof req.body.variants === 'string' ? JSON.parse(req.body.variants) : req.body.variants;

  const product = await Product.create({ ...req.body, images, variants });
  res.status(201).json({ status: 'success', data: { product } });
});

exports.updateProduct = catchAsync(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) return next(new AppError('Product not found.', 404));

  const updates = { ...req.body };

  if (req.files?.length) {
    const newImages = await Promise.all(req.files.map((f) => uploadBufferToCloudinary(f.buffer, 'products')));
    updates.images = [...product.images, ...newImages];
  }
  if (typeof updates.variants === 'string') {
    updates.variants = JSON.parse(updates.variants);
  }

  Object.assign(product, updates);
  await product.save();

  res.status(200).json({ status: 'success', data: { product } });
});

exports.deleteProduct = catchAsync(async (req, res, next) => {
  const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!product) return next(new AppError('Product not found.', 404));
  res.status(204).json({ status: 'success', data: null });
});

exports.getAllProductsAdmin = catchAsync(async (req, res) => {
  const { page = 1, limit = 30, q } = req.query;
  const filter = {};
  if (q) filter.$text = { $search: q };

  const skip = (Number(page) - 1) * Number(limit);
  const [products, total] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Product.countDocuments(filter),
  ]);

  res.status(200).json({
    status: 'success',
    results: products.length,
    total,
    page: Number(page),
    totalPages: Math.ceil(total / Number(limit)),
    data: { products },
  });
});

// ---- User management ----

exports.getAllUsers = catchAsync(async (req, res) => {
  const { page = 1, limit = 30, q } = req.query;
  const filter = {};
  if (q) filter.$or = [{ name: new RegExp(q, 'i') }, { email: new RegExp(q, 'i') }];

  const skip = (Number(page) - 1) * Number(limit);
  const [users, total] = await Promise.all([
    User.find(filter).select('-password').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    User.countDocuments(filter),
  ]);

  res.status(200).json({
    status: 'success',
    results: users.length,
    total,
    page: Number(page),
    totalPages: Math.ceil(total / Number(limit)),
    data: { users },
  });
});

exports.updateUserRole = catchAsync(async (req, res, next) => {
  const { role } = req.body;
  if (!['customer', 'admin'].includes(role)) {
    return next(new AppError('Invalid role.', 400));
  }
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
  if (!user) return next(new AppError('User not found.', 404));
  res.status(200).json({ status: 'success', data: { user } });
});

exports.toggleUserActive = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) return next(new AppError('User not found.', 404));
  user.isActive = !user.isActive;
  await user.save({ validateBeforeSave: false });
  res.status(200).json({ status: 'success', data: { user } });
});

// ---- Analytics / revenue dashboard ----

exports.getDashboardStats = catchAsync(async (req, res) => {
  const [totalUsers, totalProducts, totalOrders, revenueAgg, statusBreakdown, topProducts] =
    await Promise.all([
      User.countDocuments({ role: 'customer' }),
      Product.countDocuments({ isActive: true }),
      Order.countDocuments(),
      Order.aggregate([
        { $match: { paymentStatus: 'paid' } },
        { $group: { _id: null, revenue: { $sum: '$totalAmount' } } },
      ]),
      Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }]),
      Product.find({ isActive: true }).sort({ purchaseCount: -1 }).limit(5).select('name purchaseCount images'),
    ]);

  const last30Days = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const salesTrend = await Order.aggregate([
    { $match: { createdAt: { $gte: last30Days }, paymentStatus: 'paid' } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        revenue: { $sum: '$totalAmount' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.status(200).json({
    status: 'success',
    data: {
      totalUsers,
      totalProducts,
      totalOrders,
      totalRevenue: revenueAgg[0]?.revenue || 0,
      statusBreakdown,
      topProducts,
      salesTrend,
    },
  });
});
