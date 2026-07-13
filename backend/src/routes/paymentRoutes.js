const express = require('express');
const payment = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/create-intent', protect, payment.createPaymentIntent);
// Webhook is mounted separately in server.js with raw body parsing

module.exports = router;
