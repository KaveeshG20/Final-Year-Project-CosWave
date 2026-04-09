const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const checkRole = require('../middleware/checkRole');
const eventController = require('../controllers/eventController');

// Public routes
router.get('/', eventController.getAll);
router.get('/:id', eventController.getById);

// Admin-only routes
router.post('/', verifyToken, checkRole('admin'), eventController.create);
router.put('/:id', verifyToken, checkRole('admin'), eventController.update);
router.delete('/:id', verifyToken, checkRole('admin'), eventController.remove);

// Authenticated user routes — RSVP
router.post('/:id/rsvp', verifyToken, eventController.rsvp);
router.delete('/:id/rsvp', verifyToken, eventController.cancelRsvp);

module.exports = router;
