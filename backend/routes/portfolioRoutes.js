const express = require('express');
const router = express.Router();
const asyncHandler = require('../middleware/asyncHandler');
const verifyToken = require('../middleware/verifyToken');
const portfolioController = require('../controllers/portfolioController');

router.get('/', asyncHandler(portfolioController.getAll));
router.get('/:id', asyncHandler(portfolioController.getById));
router.post('/', verifyToken, asyncHandler(portfolioController.create));
router.put('/:id', verifyToken, asyncHandler(portfolioController.update));
router.delete('/:id', verifyToken, asyncHandler(portfolioController.remove));
router.post('/:id/like', verifyToken, asyncHandler(portfolioController.toggleLike));

module.exports = router;

