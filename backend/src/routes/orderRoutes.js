const express = require('express');
const order = require('../controllers/orderController');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.post('/', order.createOrder);
router.get('/my-orders', order.getMyOrders);
router.get('/:id', order.getOrder);
router.patch('/:id/cancel', order.cancelOrder);

// Admin
router.get('/', restrictTo('admin'), order.getAllOrders);
router.patch('/:id/status', restrictTo('admin'), order.updateOrderStatus);

module.exports = router;
