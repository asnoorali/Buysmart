const express = require('express');
const { body } = require('express-validator');
const auth = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('A valid email is required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  ],
  validate,
  auth.register
);

router.post(
  '/login',
  [body('email').isEmail().withMessage('A valid email is required'), body('password').notEmpty()],
  validate,
  auth.login
);

router.post('/logout', auth.logout);
router.post('/verify-email', auth.verifyEmail);
router.post('/resend-verification', protect, auth.resendVerificationEmail);
router.post('/forgot-password', [body('email').isEmail()], validate, auth.forgotPassword);
router.post(
  '/reset-password',
  [body('token').notEmpty(), body('password').isLength({ min: 8 })],
  validate,
  auth.resetPassword
);
router.patch(
  '/update-password',
  protect,
  [body('currentPassword').notEmpty(), body('newPassword').isLength({ min: 8 })],
  validate,
  auth.updatePassword
);
router.get('/me', protect, auth.getMe);

module.exports = router;
