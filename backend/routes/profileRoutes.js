const express = require('express');
const router = express.Router();
const asyncHandler = require('../middleware/asyncHandler');
const verifyToken = require('../middleware/verifyToken');
const upload = require('../config/multer');
const profileController = require('../controllers/profileController');

router.get('/', asyncHandler(profileController.getAll));
router.get('/me', verifyToken, asyncHandler(profileController.getMe));
router.put('/me', verifyToken, asyncHandler(profileController.updateProfile));
router.post('/me/avatar', verifyToken, upload.single('avatar'), asyncHandler(profileController.uploadAvatar));
router.get('/:username', asyncHandler(profileController.getByUsername));

module.exports = router;

