const Order = require('../models/Order');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const { catchAsync } = require('../middleware/validate');
const { AppError } = require('../middleware/errorHandler');
const { getOrCreateCart, computeTotals } = require('./cartController');
const { sendOrderConfirmationEmail } = require('../utils/email');

const generateOrderNumber = () => {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `ORD-${Date.now().toString(36).toUpperCase()}-${rand}`;
};

// POST /api/orders - creates order from current cart after payment intent confirmation
exports.createOrder = catchAsync(async (req, res, next) => {
  const { shippingAddress, paymentMethod = 'card', stripePaymentIntentId } = req.body;

  if (!shippingAddress) {
    return next(new AppError('Shipping address is required.', 400));
  }

  const cart = await getOrCreateCart(req.user.id);
  const activeItems = cart.items.filter((i) => !i.savedForLater);
  if (activeItems.length === 0) {
    return next(new AppError('Your cart is empty.', 400));
  }

  const totals = await computeTotals(cart);

  // Validate stock and build order line items
  const orderItems = [];
  for (const item of activeItems) {
    const product = await Product.findById(item.product._id);
    if (!product) return next(new AppError('One of the products in your cart no longer exists.', 400));

    const variant = product.variants.id(item.variantId);
    if (!variant || variant.stock < item.quantity) {
      return next(new AppError(`Insufficient stock for ${product.name} (${item.size}/${item.color}).`, 400));
    }

    orderItems.push({
      product: product._id,
      name: product.name,
      image: product.images[0],
      variantId: item.variantId,
      size: item.size,
      color: item.color,
      quantity: item.quantity,
      price: product.discountedPrice ?? product.price,
    });

    // Decrement stock
    variant.stock -= item.quantity;
    product.totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);
    product.purchaseCount += item.quantity;
    await product.save();
  }

  const order = await Order.create({
    user: req.user.id,
    orderNumber: generateOrderNumber(),
    items: orderItems,
    shippingAddress,
    itemsSubtotal: totals.subtotal,
    discountAmount: totals.discount,
    couponCode: cart.couponCode,
    shippingCost: totals.shippingCost,
    taxAmount: totals.taxAmount,
    totalAmount: totals.total,
    paymentMethod,
    paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
    stripePaymentIntentId,
    orderStatus: 'confirmed',
    statusHistory: [{ status: 'confirmed', note: 'Order placed' }],
    estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // +5 days
  });

  if (cart.couponCode) {
    await Coupon.findOneAndUpdate({ code: cart.couponCode }, { $inc: { usedCount: 1 } });
  }

  // Clear only purchased items (leave saved-for-later items intact)
  cart.items = cart.items.filter((i) => i.savedForLater);
  cart.couponCode = null;
  await cart.save();

  sendOrderConfirmationEmail(req.user, order).catch((err) =>
    console.error('Order confirmation email failed:', err.message)
  );

  res.status(201).json({ status: 'success', data: { order } });
});

exports.getMyOrders = catchAsync(async (req, res) => {
  const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
  res.status(200).json({ status: 'success', results: orders.length, data: { orders } });
});

exports.getOrder = catchAsync(async (req, res, next) => {
  const order = await Order.findById(req.params.id);
  if (!order) return next(new AppError('Order not found.', 404));

  if (order.user.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('You do not have access to this order.', 403));
  }

  res.status(200).json({ status: 'success', data: { order } });
});

exports.cancelOrder = catchAsync(async (req, res, next) => {
  const order = await Order.findById(req.params.id);
  if (!order) return next(new AppError('Order not found.', 404));
  if (order.user.toString() !== req.user.id) {
    return next(new AppError('You do not have access to this order.', 403));
  }
  if (!['processing', 'confirmed'].includes(order.orderStatus)) {
    return next(new AppError('This order can no longer be cancelled.', 400));
  }

  order.orderStatus = 'cancelled';
  order.statusHistory.push({ status: 'cancelled', note: 'Cancelled by customer' });
  await order.save();

  // Restock items
  for (const item of order.items) {
    await Product.updateOne(
      { _id: item.product, 'variants._id': item.variantId },
      { $inc: { 'variants.$.stock': item.quantity } }
    );
  }

  res.status(200).json({ status: 'success', data: { order } });
});

// ---- Admin ----

exports.getAllOrders = catchAsync(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status) filter.orderStatus = status;

  const skip = (Number(page) - 1) * Number(limit);
  const [orders, total] = await Promise.all([
    Order.find(filter).populate('user', 'name email').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Order.countDocuments(filter),
  ]);

  res.status(200).json({
    status: 'success',
    results: orders.length,
    total,
    page: Number(page),
    totalPages: Math.ceil(total / Number(limit)),
    data: { orders },
  });
});

exports.updateOrderStatus = catchAsync(async (req, res, next) => {
  const { orderStatus, trackingNumber, note } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) return next(new AppError('Order not found.', 404));

  if (orderStatus) {
    order.orderStatus = orderStatus;
    order.statusHistory.push({ status: orderStatus, note });
    if (orderStatus === 'delivered') order.deliveredAt = new Date();
  }
  if (trackingNumber) order.trackingNumber = trackingNumber;

  await order.save();
  res.status(200).json({ status: 'success', data: { order } });
});
