const asyncHandler = require('../middleware/asyncHandler');
const prisma = require('../lib/prisma');
const fs = require('fs');
const path = require('path');
const { createImageTo3DTask, getTaskStatus } = require('../lib/meshyApi');

const upload = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }

  const { file } = req;
  const kind = file.mimetype.startsWith('image/') ? 'image' : 'model';

  const asset = await prisma.asset.create({
    data: {
      owner_id: req.user.id,
      kind,
      url: '/uploads/' + file.filename,
      original_name: file.originalname,
      size: file.size,
      mime: file.mimetype,
    },
  });

  const { id, ...rest } = asset;
  res.status(201).json({ success: true, data: { _id: id, ...rest } });
});

const getAll = asyncHandler(async (req, res) => {
  const { kind } = req.query;
  const where = {};

  if (kind && ['image', 'model'].includes(kind)) {
    where.kind = kind;
  }

  const assets = await prisma.asset.findMany({
    where,
    orderBy: { created_at: 'desc' },
  });

  const data = assets.map((a) => {
    const { id, ...rest } = a;
    return { _id: id, ...rest };
  });

  res.status(200).json({ success: true, data });
});

/* ── Image-to-3D generation via Meshy AI ── */

const generate3D = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No image file uploaded' });
  }

  const filePath = path.join(__dirname, '..', 'uploads', req.file.filename);
  const buffer = fs.readFileSync(filePath);
  const base64 = buffer.toString('base64');
  const mimeType = req.file.mimetype || 'image/png';

  const taskId = await createImageTo3DTask(base64, mimeType);

  res.status(200).json({
    success: true,
    data: { task_id: taskId, status: 'PENDING' },
  });
});

const generate3DStatus = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  const task = await getTaskStatus(taskId);

  res.status(200).json({
    success: true,
    data: {
      task_id: task.id,
      status: task.status,
      progress: task.progress || 0,
      model_urls: task.model_urls || null,
      thumbnail_url: task.thumbnail_url || null,
    },
  });
});

module.exports = { upload, getAll, generate3D, generate3DStatus };
