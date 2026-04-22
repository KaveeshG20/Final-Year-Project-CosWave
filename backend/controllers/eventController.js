const jwt = require('jsonwebtoken');
const asyncHandler = require('../middleware/asyncHandler');
const prisma = require('../lib/prisma');
const { tryAwardAchievements } = require('../services/achievementService');

const getAll = asyncHandler(async (req, res) => {
  const events = await prisma.event.findMany({ orderBy: { event_datetime: 'asc' } });

  const organizerIds = [...new Set(events.map((e) => e.created_by))];
  const profiles = await prisma.profile.findMany({
    where: { user_id: { in: organizerIds } },
    select: { user_id: true, display_name: true },
  });
  const profileMap = {};
  profiles.forEach((p) => { profileMap[p.user_id] = p.display_name; });

  const regCounts = await prisma.registration.groupBy({
    by: ['event_id'],
    where: { status: 'registered' },
    _count: true,
  });
  const countMap = {};
  regCounts.forEach((r) => { countMap[r.event_id] = r._count; });

  const data = events.map((e) => {
    const { id, ...rest } = e;
    return {
      _id: id,
      ...rest,
      registration_count: countMap[id] || 0,
      organizer_name: profileMap[e.created_by] || 'Unknown',
    };
  });

  res.status(200).json({ success: true, data });
});

const getById = asyncHandler(async (req, res) => {
  const event = await prisma.event.findUnique({ where: { id: req.params.id } });
  if (!event) {
    const err = new Error('Event not found');
    err.status = 404;
    throw err;
  }

  const registration_count = await prisma.registration.count({
    where: { event_id: event.id, status: 'registered' },
  });

  const profile = await prisma.profile.findUnique({
    where: { user_id: event.created_by },
    select: { display_name: true },
  });

  const { id, ...rest } = event;
  const data = { _id: id, ...rest, registration_count, organizer_name: profile?.display_name || 'Unknown' };

  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const reg = await prisma.registration.findUnique({
        where: { event_id_user_id: { event_id: event.id, user_id: decoded.id } },
      });
      data.is_registered = reg?.status === 'registered';
    } catch (_) {
      data.is_registered = false;
    }
  }

  res.status(200).json({ success: true, data });
});

const create = asyncHandler(async (req, res) => {
  const { title, description, location, cover_image, event_datetime, registration_deadline } = req.body;

  const event = await prisma.event.create({
    data: {
      created_by: req.user.id,
      title,
      description,
      location,
      cover_image,
      event_datetime: new Date(event_datetime),
      registration_deadline: new Date(registration_deadline),
    },
  });

  const { id, ...rest } = event;
  res.status(201).json({ success: true, data: { _id: id, ...rest } });
});

const update = asyncHandler(async (req, res) => {
  const existing = await prisma.event.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    const err = new Error('Event not found');
    err.status = 404;
    throw err;
  }

  const updateData = {};
  const fields = ['title', 'description', 'location', 'cover_image', 'event_datetime', 'registration_deadline'];
  fields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updateData[field] = (field === 'event_datetime' || field === 'registration_deadline')
        ? new Date(req.body[field])
        : req.body[field];
    }
  });

  const event = await prisma.event.update({ where: { id: req.params.id }, data: updateData });

  const { id, ...rest } = event;
  res.status(200).json({ success: true, data: { _id: id, ...rest } });
});

const remove = asyncHandler(async (req, res) => {
  const event = await prisma.event.findUnique({ where: { id: req.params.id } });
  if (!event) {
    const err = new Error('Event not found');
    err.status = 404;
    throw err;
  }

  await prisma.event.delete({ where: { id: event.id } });

  res.status(200).json({ success: true, data: { message: 'Event deleted' } });
});

const rsvp = asyncHandler(async (req, res) => {
  const [event, user] = await Promise.all([
    prisma.event.findUnique({ where: { id: req.params.id } }),
    prisma.user.findUnique({ where: { id: req.user.id } }),
  ]);
  if (!event) {
    const err = new Error('Event not found');
    err.status = 404;
    throw err;
  }
  if (!user) {
    const err = new Error('Session expired - please log in again');
    err.status = 401;
    throw err;
  }

  const registration = await prisma.registration.upsert({
    where: { event_id_user_id: { event_id: event.id, user_id: req.user.id } },
    update: { status: 'registered' },
    create: { event_id: event.id, user_id: req.user.id, status: 'registered' },
  });
  await tryAwardAchievements(req.user.id);

  const { id, ...rest } = registration;
  res.status(200).json({ success: true, data: { _id: id, ...rest } });
});

const cancelRsvp = asyncHandler(async (req, res) => {
  const reg = await prisma.registration.findUnique({
    where: { event_id_user_id: { event_id: req.params.id, user_id: req.user.id } },
  });

  if (!reg) {
    const err = new Error('Registration not found');
    err.status = 404;
    throw err;
  }

  const registration = await prisma.registration.update({
    where: { event_id_user_id: { event_id: req.params.id, user_id: req.user.id } },
    data: { status: 'cancelled' },
  });

  const { id, ...rest } = registration;
  res.status(200).json({ success: true, data: { _id: id, ...rest } });
});

module.exports = { getAll, getById, create, update, remove, rsvp, cancelRsvp };
