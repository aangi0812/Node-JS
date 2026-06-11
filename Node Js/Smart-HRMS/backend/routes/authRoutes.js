const express = require('express');
const router = express.Router();
const { register, login, getProfile, getNotifications, markNotificationRead, forgotPassword } = require('../controllers/authController');
const { verifyToken } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.get('/profile', verifyToken, getProfile);
router.get('/notifications', verifyToken, getNotifications);
router.post('/notifications/read', verifyToken, markNotificationRead);

module.exports = router;
