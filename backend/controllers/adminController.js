const asyncHandler = require('../middleware/asyncHandler');
const prisma = require('../lib/prisma');
const { parseJson } = require('../lib/helpers');

const getStats = asyncHandler(async (req, res) => {
  const [totalUsers, totalPortfolio, totalProjects, totalEvents, suspendedUsers] = await Promise.all([
    prisma.user.count(),
    prisma.portfolioItem.count(),
    prisma.project.count(),
    prisma.event.count(),
    prisma.user.count({ where: { is_suspended: true } }),
  ]);

  res.status(200).json({
    success: true,
    data: { totalUsers, totalPortfolio, totalProjects, totalEvents, suspendedUsers },
  });
});

const getUsers = asyncHandler(async (req, res) => {
  const users = await prisma.user.findMany({
    select: { id: true, email: true, role: true, is_suspended: true, created_at: true },
  });

  const userIds = users.map((u) => u.id);
  const profiles = await prisma.profile.findMany({
    where: { user_id: { in: userIds } },
    select: { user_id: true, display_name: true, username: true },
  });
  const profileMap = {};
  profiles.forEach((p) => { profileMap[p.user_id] = p; });

  const result = users.map((u) => {
    const profile = profileMap[u.id];
    return {
      _id: u.id,
      email: u.email,
      role: u.role,
      is_suspended: u.is_suspended,
      created_at: u.created_at,
      display_name: profile?.display_name || '',
      username: profile?.username || '',
    };
  });

  res.status(200).json({ success: true, data: result });
});

const suspendUser = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  await prisma.user.update({ where: { id: req.params.id }, data: { is_suspended: true } });

  res.status(200).json({ success: true, data: { id: user.id, is_suspended: true } });
});

const unsuspendUser = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  await prisma.user.update({ where: { id: req.params.id }, data: { is_suspended: false } });

  res.status(200).json({ success: true, data: { id: user.id, is_suspended: false } });
});

const deleteUser = asyncHandler(async (req, res) => {
  const userId = req.params.id;

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  // Delete tasks where user is assignee or creator (not covered by cascade)
  await prisma.task.deleteMany({
    where: { OR: [{ assigned_to: userId }, { created_by: userId }] },
  });

  // Cascade handles profile, portfolio, members, notifications, etc.
  await prisma.user.delete({ where: { id: userId } });

  res.status(200).json({ success: true, data: { id: userId, deleted: true } });
});

const getContent = asyncHandler(async (req, res) => {
  const items = await prisma.portfolioItem.findMany();

  const userIds = [...new Set(items.map((i) => i.user_id))];
  const profiles = await prisma.profile.findMany({
    where: { user_id: { in: userIds } },
    select: { user_id: true, display_name: true, username: true },
  });
  const profileMap = {};
  profiles.forEach((p) => { profileMap[p.user_id] = p; });

  const result = items.map((item) => {
    const profile = profileMap[item.user_id];
    const parsed = parseJson(item, ['tags', 'images']);
    const { id, ...rest } = parsed;
    return {
      _id: id,
      ...rest,
      author_name: profile?.display_name || '',
      author_username: profile?.username || '',
    };
  });

  res.status(200).json({ success: true, data: result });
});

const deleteContent = asyncHandler(async (req, res) => {
  const item = await prisma.portfolioItem.findUnique({ where: { id: req.params.id } });
  if (!item) {
    return res.status(404).json({ success: false, message: 'Portfolio item not found' });
  }

  await prisma.portfolioItem.delete({ where: { id: req.params.id } });

  res.status(200).json({ success: true, data: { id: req.params.id, deleted: true } });
});

const getRegistrations = asyncHandler(async (req, res) => {
  const registrations = await prisma.registration.findMany({
    include: {
      event: { select: { id: true, title: true, event_datetime: true, location: true } },
      user: { select: { id: true, email: true } },
    },
    orderBy: { created_at: 'desc' },
  });

  const userIds = [...new Set(registrations.map((r) => r.user_id))];
  const profiles = await prisma.profile.findMany({
    where: { user_id: { in: userIds } },
    select: { user_id: true, display_name: true, username: true },
  });
  const profileMap = {};
  profiles.forEach((p) => { profileMap[p.user_id] = p; });

  const result = registrations.map((r) => {
    const profile = profileMap[r.user_id];
    return {
      _id: r.id,
      event_id: r.event_id,
      user_id: r.user_id,
      status: r.status,
      created_at: r.created_at,
      event_title: r.event?.title || 'Unknown Event',
      event_datetime: r.event?.event_datetime || null,
      event_location: r.event?.location || '',
      user_email: r.user?.email || '',
      display_name: profile?.display_name || '',
      username: profile?.username || '',
    };
  });

  res.status(200).json({ success: true, data: result });
});

const updateRegistrationStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['registered', 'cancelled'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status' });
  }

  const reg = await prisma.registration.findUnique({ where: { id: req.params.id } });
  if (!reg) {
    return res.status(404).json({ success: false, message: 'Registration not found' });
  }

  const updated = await prisma.registration.update({
    where: { id: req.params.id },
    data: { status },
  });

  res.status(200).json({ success: true, data: { _id: updated.id, status: updated.status } });
});

const getAnalytics = asyncHandler(async (req, res) => {
  const portfolioByCategory = await prisma.portfolioItem.groupBy({
    by: ['category'],
    _count: { _all: true },
  });

  const regByEvent = await prisma.registration.groupBy({
    by: ['event_id'],
    where: { status: 'registered' },
    _count: { _all: true },
    orderBy: { _count: { event_id: 'desc' } },
    take: 6,
  });

  const eventIds = regByEvent.map((r) => r.event_id);
  const events = await prisma.event.findMany({
    where: { id: { in: eventIds } },
    select: { id: true, title: true },
  });
  const eventMap = {};
  events.forEach((e) => { eventMap[e.id] = e.title; });

  const usersByMonth = await prisma.$queryRaw`
    SELECT strftime('%Y-%m', created_at) as month, COUNT(*) as count
    FROM "User"
    WHERE created_at >= date('now', '-6 months')
    GROUP BY month
    ORDER BY month ASC
  `;

  res.status(200).json({
    success: true,
    data: {
      portfolioByCategory: portfolioByCategory.map((c) => ({
        category: c.category,
        count: c._count._all,
      })),
      registrationsByEvent: regByEvent.map((r) => ({
        event_title: (eventMap[r.event_id] || 'Unknown').substring(0, 20),
        count: r._count._all,
      })),
      usersByMonth: usersByMonth.map((r) => ({ month: String(r.month), count: Number(r.count) })),
    },
  });
});

module.exports = { getStats, getUsers, suspendUser, unsuspendUser, deleteUser, getContent, deleteContent, getRegistrations, updateRegistrationStatus, getAnalytics };
