const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const checkRole = require('../middleware/checkRole');
const achievementController = require('../controllers/achievementController');

router.get('/me', verifyToken, achievementController.getMine);
router.get('/user/:username', achievementController.getByUsername);
router.post('/recompute', verifyToken, checkRole('admin'), achievementController.recompute);

module.exports = router;
