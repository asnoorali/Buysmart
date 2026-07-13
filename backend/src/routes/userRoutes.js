const express = require('express');
const user = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { upload } = require('../utils/upload');

const router = express.Router();

router.use(protect);

router.patch('/profile', upload.single('avatar'), user.updateProfile);
router.delete('/deactivate', user.deactivateAccount);

router.route('/addresses').get(user.getAddresses).post(user.addAddress);
router.route('/addresses/:addressId').patch(user.updateAddress).delete(user.deleteAddress);

router.get('/wishlist', user.getWishlist);
router.post('/wishlist/:productId', user.addToWishlist);
router.delete('/wishlist/:productId', user.removeFromWishlist);

module.exports = router;
