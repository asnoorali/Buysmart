const Coupon = require('../models/Coupon');
const { catchAsync } = require('../middleware/validate');
const { AppError } = require('../middleware/errorHandler');

exports.getCoupons = catchAsync(async (req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.status(200).json({ status: 'success', data: { coupons } });
});

exports.createCoupon = catchAsync(async (req, res) => {
  const coupon = await Coupon.create(req.body);
  res.status(201).json({ status: 'success', data: { coupon } });
});

exports.updateCoupon = catchAsync(async (req, res, next) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!coupon) return next(new AppError('Coupon not found.', 404));
  res.status(200).json({ status: 'success', data: { coupon } });
});

exports.deleteCoupon = catchAsync(async (req, res, next) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) return next(new AppError('Coupon not found.', 404));
  res.status(204).json({ status: 'success', data: null });
});
