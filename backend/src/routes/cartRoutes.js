const express = require('express');
const cart = require('../controllers/cartController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.get('/', cart.getCart);
router.post('/items', cart.addItem);
router.patch('/items/:itemId', cart.updateItemQuantity);
router.delete('/items/:itemId', cart.removeItem);
router.patch('/items/:itemId/save-for-later', cart.saveForLater);
router.post('/coupon', cart.applyCoupon);
router.delete('/coupon', cart.removeCoupon);
router.delete('/', cart.clearCart);

module.exports = router;
