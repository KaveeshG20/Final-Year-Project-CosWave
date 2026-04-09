const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const aiController = require('../controllers/aiController');

router.post('/recommend', verifyToken, aiController.recommend);
router.get('/history', verifyToken, aiController.getHistory);
router.post('/chat', verifyToken, aiController.chat);

module.exports = router;

