const asyncHandler = require('../middleware/asyncHandler');
const prisma = require('../lib/prisma');
const { parseJson } = require('../lib/helpers');

const getAll = asyncHandler(async (req, res) => {
  const notifications = await prisma.notification.findMany({
    where: { user_id: req.user.id },
    orderBy: { created_at: 'desc' },
  });

  const data = notifications.map((n) => {
    const { id, ...rest } = parseJson(n, ['payload']);
    return { _id: id, ...rest };
  });

  res.status(200).json({ success: true, data });
});

const markRead = asyncHandler(async (req, res) => {
  const result = await prisma.notification.updateMany({
    where: { id: req.params.id, user_id: req.user.id },
    data: { read_at: new Date() },
  });

  if (result.count === 0) {
    const err = new Error('Notification not found');
    err.status = 404;
    throw err;
  }

  const updated = await prisma.notification.findUnique({ where: { id: req.params.id } });
  const parsed = parseJson(updated, ['payload']);
  const { id, ...rest } = parsed;

  res.status(200).json({ success: true, data: { _id: id, ...rest } });
});

const markAllRead = asyncHandler(async (req, res) => {
  const result = await prisma.notification.updateMany({
    where: { user_id: req.user.id, read_at: null },
    data: { read_at: new Date() },
  });

  res.status(200).json({
    success: true,
    data: { modified_count: result.count },
  });
});

module.exports = { getAll, markRead, markAllRead };
