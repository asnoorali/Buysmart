const express = require('express');
const product = require('../controllers/productController');
const { protect, attachUserIfPresent } = require('../middleware/auth');

const router = express.Router();

router.get('/recommendations', attachUserIfPresent, product.getRecommendations);
router.get('/recently-viewed', protect, product.getRecentlyViewed);
router.get('/', attachUserIfPresent, product.getProducts);
router.get('/:slug', attachUserIfPresent, product.getProduct);

router.get('/:id/frequently-bought-together', product.getFrequentlyBoughtTogether);
router.post('/:id/reviews', protect, product.createProductReview);
router.delete('/:id/reviews/:reviewId', protect, product.deleteProductReview);

module.exports = router;
