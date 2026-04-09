const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const notificationController = require('../controllers/notificationController');

// All routes require authentication
router.get('/', verifyToken, notificationController.getAll);
router.put('/read-all', verifyToken, notificationController.markAllRead);
router.put('/:id/read', verifyToken, notificationController.markRead);

module.exports = router;
