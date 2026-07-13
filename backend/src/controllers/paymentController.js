const Stripe = require('stripe');
const { catchAsync } = require('../middleware/validate');
const { AppError } = require('../middleware/errorHandler');
const { getOrCreateCart, computeTotals } = require('./cartController');
const Order = require('../models/Order');

const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

// POST /api/payments/create-intent
// Creates a Stripe PaymentIntent for the current cart total
exports.createPaymentIntent = catchAsync(async (req, res, next) => {
  const cart = await getOrCreateCart(req.user.id);
  const totals = await computeTotals(cart);

  if (totals.total <= 0) {
    return next(new AppError('Your cart is empty.', 400));
  }

  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(totals.total * 100), // Stripe expects the smallest currency unit
    currency: 'usd',
    metadata: { userId: req.user.id.toString() },
    automatic_payment_methods: { enabled: true },
  });

  res.status(200).json({
    status: 'success',
    data: { clientSecret: paymentIntent.client_secret, totals },
  });
});

// POST /api/payments/webhook
// Stripe webhook to confirm payment and finalize orders.
// NOTE: this route must receive the RAW body, not JSON-parsed (configured in server.js)
exports.stripeWebhook = catchAsync(async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Stripe webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'payment_intent.succeeded') {
    const intent = event.data.object;
    await Order.findOneAndUpdate(
      { stripePaymentIntentId: intent.id },
      { paymentStatus: 'paid', orderStatus: 'confirmed' }
    );
  }

  if (event.type === 'payment_intent.payment_failed') {
    const intent = event.data.object;
    await Order.findOneAndUpdate({ stripePaymentIntentId: intent.id }, { paymentStatus: 'failed' });
  }

  res.status(200).json({ received: true });
});
