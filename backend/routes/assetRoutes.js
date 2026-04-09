const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const upload = require('../config/multer');
const assetController = require('../controllers/assetController');

router.post('/upload', verifyToken, upload.single('file'), assetController.upload);
router.get('/', assetController.getAll);

// Image-to-3D generation (Meshy AI)
router.post('/generate-3d', verifyToken, upload.single('file'), assetController.generate3D);
router.get('/generate-3d/:taskId', verifyToken, assetController.generate3DStatus);

module.exports = router;

