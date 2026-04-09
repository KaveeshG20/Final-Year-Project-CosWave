const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const taskController = require('../controllers/taskController');

// Tasks scoped to a project
router.get('/project/:projectId',  verifyToken, taskController.getByProject);
router.post('/project/:projectId', verifyToken, taskController.create);

// Individual task operations
router.put('/:taskId',    verifyToken, taskController.update);
router.delete('/:taskId', verifyToken, taskController.remove);

module.exports = router;
