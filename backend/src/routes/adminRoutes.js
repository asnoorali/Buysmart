const express = require('express');
const admin = require('../controllers/adminController');
const { protect, restrictTo } = require('../middleware/auth');
const { upload } = require('../utils/upload');

const router = express.Router();
router.use(protect, restrictTo('admin'));

router.get('/dashboard', admin.getDashboardStats);

router.get('/products', admin.getAllProductsAdmin);
router.post('/products', upload.array('images', 8), admin.createProduct);
router.patch('/products/:id', upload.array('images', 8), admin.updateProduct);
router.delete('/products/:id', admin.deleteProduct);

router.get('/users', admin.getAllUsers);
router.patch('/users/:id/role', admin.updateUserRole);
router.patch('/users/:id/toggle-active', admin.toggleUserActive);

module.exports = router;
