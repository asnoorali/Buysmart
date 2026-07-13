const express = require('express');
const coupon = require('../controllers/couponController');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();
router.use(protect, restrictTo('admin'));

router.route('/').get(coupon.getCoupons).post(coupon.createCoupon);
router.route('/:id').patch(coupon.updateCoupon).delete(coupon.deleteCoupon);

module.exports = router;
