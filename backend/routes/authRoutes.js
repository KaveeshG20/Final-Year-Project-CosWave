const express = require('express');
const router = express.Router();
const asyncHandler = require('../middleware/asyncHandler');
const verifyToken = require('../middleware/verifyToken');
const authController = require('../controllers/authController');

router.post('/register', asyncHandler(authController.register));
router.post('/login', asyncHandler(authController.login));
router.get('/me', verifyToken, asyncHandler(authController.getMe));

module.exports = router;

