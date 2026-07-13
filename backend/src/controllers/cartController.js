const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const { catchAsync } = require('../middleware/validate');
const { AppError } = require('../middleware/errorHandler');

const SHIPPING_FLAT_RATE = 5.99;
const FREE_SHIPPING_THRESHOLD = 75;
const TAX_RATE = 0.0825; // example flat rate; swap for a real tax service in production

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    select: 'name images price discountPercent variants isActive slug',
  });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  return cart;
};

const computeTotals = async (cart) => {
  const activeItems = cart.items.filter((i) => !i.savedForLater);

  let subtotal = 0;
  for (const item of activeItems) {
    if (!item.product) continue;
    const price = item.product.discountedPrice ?? item.product.price;
    subtotal += price * item.quantity;
  }

  let discount = 0;
  let couponError = null;
  if (cart.couponCode) {
    const coupon = await Coupon.findOne({ code: cart.couponCode });
    if (coupon) {
      const validity = coupon.isValid(subtotal);
      if (validity.valid) {
        discount =
          coupon.discountType === 'percentage'
            ? subtotal * (coupon.discountValue / 100)
            : coupon.discountValue;
        if (coupon.maxDiscountAmount) discount = Math.min(discount, coupon.maxDiscountAmount);
      } else {
        couponError = validity.reason;
      }
    }
  }

  const discountedSubtotal = Math.max(subtotal - discount, 0);
  const shippingCost = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT_RATE;
  const taxAmount = Math.round(discountedSubtotal * TAX_RATE * 100) / 100;
  const total = Math.round((discountedSubtotal + shippingCost + taxAmount) * 100) / 100;

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    discount: Math.round(discount * 100) / 100,
    shippingCost,
    taxAmount,
    total,
    couponError,
  };
};

exports.getCart = catchAsync(async (req, res) => {
  const cart = await getOrCreateCart(req.user.id);
  const totals = await computeTotals(cart);
  res.status(200).json({ status: 'success', data: { cart, totals } });
});

exports.addItem = catchAsync(async (req, res, next) => {
  const { productId, variantId, quantity = 1 } = req.body;

  const product = await Product.findById(productId);
  if (!product || !product.isActive) return next(new AppError('Product not found.', 404));

  const variant = product.variants.id(variantId);
  if (!variant) return next(new AppError('Selected size/color is not available.', 400));
  if (variant.stock < quantity) return next(new AppError('Not enough stock available.', 400));

  const cart = await getOrCreateCart(req.user.id);
  const existingItem = cart.items.find(
    (i) => i.product._id.toString() === productId && i.variantId.toString() === variantId && !i.savedForLater
  );

  if (existingItem) {
    existingItem.quantity += Number(quantity);
  } else {
    cart.items.push({
      product: productId,
      variantId,
      size: variant.size,
      color: variant.color,
      quantity,
      priceAtAdd: product.discountedPrice ?? product.price,
    });
  }

  await cart.save();
  const populated = await getOrCreateCart(req.user.id);
  const totals = await computeTotals(populated);
  res.status(200).json({ status: 'success', data: { cart: populated, totals } });
});

exports.updateItemQuantity = catchAsync(async (req, res, next) => {
  const { quantity } = req.body;
  const cart = await Cart.findOne({ user: req.user.id });
  if (!cart) return next(new AppError('Cart not found.', 404));

  const item = cart.items.id(req.params.itemId);
  if (!item) return next(new AppError('Cart item not found.', 404));

  if (quantity <= 0) {
    item.deleteOne();
  } else {
    item.quantity = quantity;
  }

  await cart.save();
  const populated = await getOrCreateCart(req.user.id);
  const totals = await computeTotals(populated);
  res.status(200).json({ status: 'success', data: { cart: populated, totals } });
});

exports.removeItem = catchAsync(async (req, res, next) => {
  const cart = await Cart.findOne({ user: req.user.id });
  if (!cart) return next(new AppError('Cart not found.', 404));

  const item = cart.items.id(req.params.itemId);
  if (!item) return next(new AppError('Cart item not found.', 404));

  item.deleteOne();
  await cart.save();

  const populated = await getOrCreateCart(req.user.id);
  const totals = await computeTotals(populated);
  res.status(200).json({ status: 'success', data: { cart: populated, totals } });
});

exports.saveForLater = catchAsync(async (req, res, next) => {
  const cart = await Cart.findOne({ user: req.user.id });
  if (!cart) return next(new AppError('Cart not found.', 404));

  const item = cart.items.id(req.params.itemId);
  if (!item) return next(new AppError('Cart item not found.', 404));

  item.savedForLater = !item.savedForLater;
  await cart.save();

  const populated = await getOrCreateCart(req.user.id);
  const totals = await computeTotals(populated);
  res.status(200).json({ status: 'success', data: { cart: populated, totals } });
});

exports.applyCoupon = catchAsync(async (req, res, next) => {
  const { code } = req.body;
  const coupon = await Coupon.findOne({ code: code?.toUpperCase() });
  if (!coupon) return next(new AppError('Invalid coupon code.', 404));

  const cart = await getOrCreateCart(req.user.id);
  const preTotals = await computeTotals({ ...cart.toObject(), couponCode: null });
  const validity = coupon.isValid(preTotals.subtotal);
  if (!validity.valid) return next(new AppError(validity.reason, 400));

  cart.couponCode = coupon.code;
  await cart.save();

  const populated = await getOrCreateCart(req.user.id);
  const totals = await computeTotals(populated);
  res.status(200).json({ status: 'success', data: { cart: populated, totals } });
});

exports.removeCoupon = catchAsync(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user.id });
  cart.couponCode = null;
  await cart.save();

  const populated = await getOrCreateCart(req.user.id);
  const totals = await computeTotals(populated);
  res.status(200).json({ status: 'success', data: { cart: populated, totals } });
});

exports.clearCart = catchAsync(async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user.id }, { items: [], couponCode: null });
  res.status(200).json({ status: 'success', message: 'Cart cleared.' });
});

// Exported for use in orderController when converting cart -> order
exports.computeTotals = computeTotals;
exports.getOrCreateCart = getOrCreateCart;
