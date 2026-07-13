const Category = require('../models/Category');
const { catchAsync } = require('../middleware/validate');
const { AppError } = require('../middleware/errorHandler');

exports.getCategories = catchAsync(async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort('name');
  res.status(200).json({ status: 'success', data: { categories } });
});

exports.getCategory = catchAsync(async (req, res, next) => {
  const category = await Category.findOne({ slug: req.params.slug });
  if (!category) return next(new AppError('Category not found.', 404));
  res.status(200).json({ status: 'success', data: { category } });
});

exports.createCategory = catchAsync(async (req, res) => {
  const category = await Category.create(req.body);
  res.status(201).json({ status: 'success', data: { category } });
});

exports.updateCategory = catchAsync(async (req, res, next) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!category) return next(new AppError('Category not found.', 404));
  res.status(200).json({ status: 'success', data: { category } });
});

exports.deleteCategory = catchAsync(async (req, res, next) => {
  const category = await Category.findByIdAndUpdate(req.params.id, { isActive: false });
  if (!category) return next(new AppError('Category not found.', 404));
  res.status(204).json({ status: 'success', data: null });
});
