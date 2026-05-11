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
      error: task.task_error?.message || null,
    },
  });
});

const getMyGeneratedModels = asyncHandler(async (req, res) => {
  const assets = await prisma.asset.findMany({
    where: {
      owner_id: req.user.id,
      kind: 'model',
      original_name: { startsWith: 'meshy:' },
    },
    orderBy: { created_at: 'desc' },
  });

  const data = assets.map((a) => {
    const raw = a.original_name || '';
    const sepIdx = raw.indexOf('|');
    const display_name = sepIdx >= 0 ? raw.slice(sepIdx + 1) : raw;
    const meshy_task_id = sepIdx >= 0 ? raw.slice('meshy:'.length, sepIdx) : null;
    const { id, original_name, ...rest } = a;
    return { _id: id, original_name, display_name, meshy_task_id, ...rest };
  });

  res.status(200).json({ success: true, data });
});

/* ── Persist a generated GLB so it survives Meshy URL expiry ── */

const saveGeneratedModel = asyncHandler(async (req, res) => {
  const { task_id, name } = req.body;
  if (!task_id) {
    return res.status(400).json({ success: false, message: 'task_id required' });
  }

  // The JWT may outlive the user record (e.g. after a DB reseed). Confirm the
  // owner still exists before we try to attach an asset to them.
  const userExists = await prisma.user.findUnique({ where: { id: req.user.id }, select: { id: true } });
  if (!userExists) {
    return res.status(401).json({ success: false, message: 'Your session is stale. Please sign in again.' });
  }

  const existing = await prisma.asset.findFirst({
    where: { owner_id: req.user.id, kind: 'model', original_name: { startsWith: `meshy:${task_id}` } },
  });
  if (existing) {
    const { id, ...rest } = existing;
    return res.status(200).json({ success: true, data: { _id: id, ...rest } });
  }

  const task = await getTaskStatus(task_id);
  if (task.status !== 'SUCCEEDED') {
    return res.status(400).json({ success: false, message: `task not ready (status: ${task.status})` });
  }
  const meshyUrl = task.model_urls?.glb;
  if (!meshyUrl) {
    return res.status(400).json({ success: false, message: 'no glb url in meshy response' });
  }

  const upstream = await fetch(meshyUrl);
  if (!upstream.ok) {
    return res.status(502).json({ success: false, message: 'failed to download glb from meshy' });
  }
  const buffer = Buffer.from(await upstream.arrayBuffer());

  const filename = `meshy-${task_id}-${Date.now()}.glb`;
  const filePath = path.join(__dirname, '..', 'uploads', filename);
  fs.writeFileSync(filePath, buffer);

  const displayName = (name && name.trim()) || `Generated ${task_id.slice(0, 8)}`;
  const asset = await prisma.asset.create({
    data: {
      owner_id: req.user.id,
      kind: 'model',
      url: '/uploads/' + filename,
      original_name: `meshy:${task_id}|${displayName}`,
      size: buffer.length,
      mime: 'model/gltf-binary',
    },
  });

  const { id, ...rest } = asset;
  res.status(201).json({ success: true, data: { _id: id, ...rest } });
});

/* ── Backfill DB rows for GLBs already on disk (orphaned by past FK failures) ── */

const syncOrphanModels = asyncHandler(async (req, res) => {
  const userExists = await prisma.user.findUnique({ where: { id: req.user.id }, select: { id: true } });
  if (!userExists) {
    return res.status(401).json({ success: false, message: 'Your session is stale. Please sign in again.' });
  }

  const uploadsDir = path.join(__dirname, '..', 'uploads');
  let files = [];
  try {
    files = fs.readdirSync(uploadsDir);
  } catch {
    return res.status(200).json({ success: true, data: { imported: 0 } });
  }

  const pattern = /^meshy-([0-9a-f-]+)-\d+\.glb$/i;
  let imported = 0;
  for (const file of files) {
    const m = file.match(pattern);
    if (!m) continue;
    const taskId = m[1];

    const exists = await prisma.asset.findFirst({
      where: { original_name: { startsWith: `meshy:${taskId}` } },
      select: { id: true },
    });
    if (exists) continue;

    const filePath = path.join(uploadsDir, file);
    let size = 0;
    try {
      size = fs.statSync(filePath).size;
    } catch {
      continue;
    }

    await prisma.asset.create({
      data: {
        owner_id: req.user.id,
        kind: 'model',
        url: '/uploads/' + file,
        original_name: `meshy:${taskId}|Imported ${taskId.slice(0, 8)}`,
        size,
        mime: 'model/gltf-binary',
      },
    });
    imported++;
  }

  res.status(200).json({ success: true, data: { imported } });
});

/* ── Proxy Meshy CDN GLB to bypass browser CORS ── */

const ALLOWED_HOSTS = ['assets.meshy.ai'];

const proxyModel = asyncHandler(async (req, res) => {
  const { url } = req.query;
  if (!url || typeof url !== 'string') {
    return res.status(400).json({ success: false, message: 'url query param is required' });
  }

  let target;
  try {
    target = new URL(url);
  } catch {
    return res.status(400).json({ success: false, message: 'invalid url' });
  }
  if (!ALLOWED_HOSTS.includes(target.hostname)) {
    return res.status(400).json({ success: false, message: 'host not allowed' });
  }

  const upstream = await fetch(target.toString());
  if (!upstream.ok || !upstream.body) {
    return res.status(upstream.status).json({ success: false, message: 'upstream fetch failed' });
  }

  res.setHeader('Content-Type', upstream.headers.get('content-type') || 'model/gltf-binary');
  const len = upstream.headers.get('content-length');
  if (len) res.setHeader('Content-Length', len);
  res.setHeader('Cache-Control', 'private, max-age=3600');

  const { Readable } = require('stream');
  Readable.fromWeb(upstream.body).pipe(res);
});

module.exports = { upload, getAll, generate3D, generate3DStatus, saveGeneratedModel, getMyGeneratedModels, syncOrphanModels, proxyModel };
