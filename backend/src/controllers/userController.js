const User = require('../models/User');
const Product = require('../models/Product');
const { catchAsync } = require('../middleware/validate');
const { AppError } = require('../middleware/errorHandler');
const { uploadBufferToCloudinary } = require('../utils/upload');

exports.updateProfile = catchAsync(async (req, res, next) => {
  const allowedFields = ['name', 'phone'];
  const updates = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  if (req.file) {
    updates.avatar = await uploadBufferToCloudinary(req.file.buffer, 'avatars');
  }

  const user = await User.findByIdAndUpdate(req.user.id, updates, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({ status: 'success', data: { user } });
});

exports.deactivateAccount = catchAsync(async (req, res) => {
  await User.findByIdAndUpdate(req.user.id, { isActive: false });
  res.status(200).json({ status: 'success', message: 'Account deactivated.' });
});

// ---- Address management ----

exports.getAddresses = catchAsync(async (req, res) => {
  const user = await User.findById(req.user.id);
  res.status(200).json({ status: 'success', data: { addresses: user.addresses } });
});

exports.addAddress = catchAsync(async (req, res) => {
  const user = await User.findById(req.user.id);

  if (req.body.isDefault) {
    user.addresses.forEach((a) => (a.isDefault = false));
  }

  user.addresses.push(req.body);
  await user.save();
  res.status(201).json({ status: 'success', data: { addresses: user.addresses } });
});

exports.updateAddress = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id);
  const address = user.addresses.id(req.params.addressId);
  if (!address) return next(new AppError('Address not found.', 404));

  if (req.body.isDefault) {
    user.addresses.forEach((a) => (a.isDefault = false));
  }

  Object.assign(address, req.body);
  await user.save();
  res.status(200).json({ status: 'success', data: { addresses: user.addresses } });
});

exports.deleteAddress = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id);
  const address = user.addresses.id(req.params.addressId);
  if (!address) return next(new AppError('Address not found.', 404));

  address.deleteOne();
  await user.save();
  res.status(200).json({ status: 'success', data: { addresses: user.addresses } });
});

// ---- Wishlist ----

exports.getWishlist = catchAsync(async (req, res) => {
  const user = await User.findById(req.user.id).populate('wishlist');
  res.status(200).json({ status: 'success', data: { wishlist: user.wishlist } });
});

exports.addToWishlist = catchAsync(async (req, res, next) => {
  const product = await Product.findById(req.params.productId);
  if (!product) return next(new AppError('Product not found.', 404));

  const user = await User.findById(req.user.id);
  if (!user.wishlist.includes(product._id)) {
    user.wishlist.push(product._id);
    await user.save();
  }
  res.status(200).json({ status: 'success', data: { wishlist: user.wishlist } });
});

exports.removeFromWishlist = catchAsync(async (req, res) => {
  const user = await User.findById(req.user.id);
  user.wishlist = user.wishlist.filter((id) => id.toString() !== req.params.productId);
  await user.save();
  res.status(200).json({ status: 'success', data: { wishlist: user.wishlist } });
});
