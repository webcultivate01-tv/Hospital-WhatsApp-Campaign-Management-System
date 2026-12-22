// URLs for the auth module (mounted at /api/auth in server.js)
const router = require('express').Router();
const c = require('../controllers/authController');
const requireAdmin = require('../middleware/auth');

// public
router.post('/login', c.login);
router.post('/forgot-password', c.forgotPassword);
router.post('/verify-code', c.verifyCode);
router.post('/reset-password', c.resetPassword);

// needs login
router.get('/me', requireAdmin, c.getMe);
router.put('/me', requireAdmin, c.updateProfile);
router.put('/password', requireAdmin, c.changePassword);

module.exports = router;
