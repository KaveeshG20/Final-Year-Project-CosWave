const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const projectController = require('../controllers/projectController');

// Project CRUD
router.get('/',    verifyToken, projectController.getAll);
router.get('/:id', verifyToken, projectController.getById);
router.post('/',   verifyToken, projectController.create);
router.put('/:id', verifyToken, projectController.update);
router.delete('/:id', verifyToken, projectController.remove);

// Project members
router.get('/:id/members',            verifyToken, projectController.getMembers);
router.post('/:id/invite',            verifyToken, projectController.invite);
router.delete('/:id/members/:userId', verifyToken, projectController.removeMember);

module.exports = router;
