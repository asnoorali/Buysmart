const express = require('express');
const category = require('../controllers/categoryController');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

router.get('/', category.getCategories);
router.get('/:slug', category.getCategory);

router.post('/', protect, restrictTo('admin'), category.createCategory);
router.patch('/:id', protect, restrictTo('admin'), category.updateCategory);
router.delete('/:id', protect, restrictTo('admin'), category.deleteCategory);

module.exports = router;
