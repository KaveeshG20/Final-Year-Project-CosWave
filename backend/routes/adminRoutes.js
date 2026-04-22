const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const checkRole = require('../middleware/checkRole');
const adminController = require('../controllers/adminController');

router.get('/stats', verifyToken, checkRole('admin'), adminController.getStats);
router.get('/users', verifyToken, checkRole('admin'), adminController.getUsers);
router.put('/users/:id/suspend', verifyToken, checkRole('admin'), adminController.suspendUser);
router.put('/users/:id/unsuspend', verifyToken, checkRole('admin'), adminController.unsuspendUser);
router.delete('/users/:id', verifyToken, checkRole('admin'), adminController.deleteUser);
router.get('/content', verifyToken, checkRole('admin'), adminController.getContent);
router.delete('/content/:id', verifyToken, checkRole('admin'), adminController.deleteContent);
router.get('/registrations', verifyToken, checkRole('admin'), adminController.getRegistrations);
router.put('/registrations/:id', verifyToken, checkRole('admin'), adminController.updateRegistrationStatus);
router.get('/analytics', verifyToken, checkRole('admin'), adminController.getAnalytics);

module.exports = router;

