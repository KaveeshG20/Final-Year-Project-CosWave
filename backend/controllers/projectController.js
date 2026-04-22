const asyncHandler = require('../middleware/asyncHandler');
const prisma = require('../lib/prisma');
const { tryAwardAchievements } = require('../services/achievementService');

exports.getAll = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const memberships = await prisma.projectMember.findMany({
    where: { user_id: userId },
    select: { project_id: true, role: true },
  });
  const membershipMap = {};
  memberships.forEach((m) => { membershipMap[m.project_id] = m.role; });
  const memberProjectIds = Object.keys(membershipMap);

  // My projects + all public projects (union, deduped by Prisma OR clause)
  const projects = await prisma.project.findMany({
    where: {
      OR: [
        { id: { in: memberProjectIds } },
        { visibility: 'public' },
      ],
    },
    orderBy: { created_at: 'desc' },
  });

  const allProjectIds = projects.map((p) => p.id);

  const ownerIds = [...new Set(projects.map((p) => p.owner_id))];
  const ownerProfiles = await prisma.profile.findMany({
    where: { user_id: { in: ownerIds } },
    select: { user_id: true, display_name: true },
  });
  const ownerMap = {};
  ownerProfiles.forEach((p) => { ownerMap[p.user_id] = p.display_name; });

  const memberCounts = await prisma.projectMember.groupBy({
    by: ['project_id'],
    where: { project_id: { in: allProjectIds } },
    _count: { _all: true },
  });
  const memberCountMap = {};
  memberCounts.forEach((m) => { memberCountMap[m.project_id] = m._count._all; });

  const taskStats = await prisma.task.groupBy({
    by: ['project_id', 'status'],
    where: { project_id: { in: allProjectIds } },
    _count: { _all: true },
  });
  const taskStatsMap = {};
  taskStats.forEach((t) => {
    if (!taskStatsMap[t.project_id]) taskStatsMap[t.project_id] = { todo: 0, in_progress: 0, done: 0 };
    taskStatsMap[t.project_id][t.status] = t._count._all;
  });

  const data = projects.map((p) => {
    const { id, ...rest } = p;
    const s = taskStatsMap[id] || { todo: 0, in_progress: 0, done: 0 };
    const total = s.todo + s.in_progress + s.done;
    return {
      _id: id,
      ...rest,
      owner_name: ownerMap[p.owner_id] || 'Unknown',
      member_count: memberCountMap[id] || 0,
      is_member: !!membershipMap[id],
      my_role: membershipMap[id] || null,
      task_stats: { ...s, total, progress: total > 0 ? Math.round((s.done / total) * 100) : 0 },
    };
  });

  res.status(200).json({ success: true, data });
});

exports.getById = asyncHandler(async (req, res) => {
  const project = await prisma.project.findUnique({ where: { id: req.params.id } });
  if (!project) {
    return res.status(404).json({ success: false, message: 'Project not found' });
  }

  const membership = await prisma.projectMember.findUnique({
    where: { project_id_user_id: { project_id: project.id, user_id: req.user.id } },
  });

  const canAccess = !!membership || req.user.role === 'admin' || project.visibility === 'public';
  if (!canAccess) {
    return res.status(403).json({ success: false, message: 'Forbidden: not a project member' });
  }

  const ownerProfile = await prisma.profile.findUnique({
    where: { user_id: project.owner_id },
    select: { display_name: true },
  });

  const member_count = await prisma.projectMember.count({ where: { project_id: project.id } });

  const statsAgg = await prisma.task.groupBy({
    by: ['status'],
    where: { project_id: project.id },
    _count: { _all: true },
  });
  const task_stats = { todo: 0, in_progress: 0, done: 0 };
  statsAgg.forEach((s) => { task_stats[s.status] = s._count._all; });
  const total = task_stats.todo + task_stats.in_progress + task_stats.done;
  task_stats.total = total;
  task_stats.progress = total > 0 ? Math.round((task_stats.done / total) * 100) : 0;

  const { id, ...rest } = project;
  res.status(200).json({
    success: true,
    data: { _id: id, ...rest, owner_name: ownerProfile?.display_name || 'Unknown', member_count, task_stats },
  });
});

exports.create = asyncHandler(async (req, res) => {
  const { title, description, deadline, target_event_id, visibility, cover_image } = req.body;

  const project = await prisma.$transaction(async (tx) => {
    const created = await tx.project.create({
      data: {
        owner_id: req.user.id,
        title,
        description,
        deadline: deadline ? new Date(deadline) : null,
        target_event_id,
        visibility,
        cover_image,
      },
    });
    await tx.projectMember.create({
      data: { project_id: created.id, user_id: req.user.id, role: 'owner' },
    });
    return created;
  });

  const { id, ...rest } = project;
  await tryAwardAchievements(req.user.id);
  res.status(201).json({ success: true, data: { _id: id, ...rest } });
});

exports.update = asyncHandler(async (req, res) => {
  const project = await prisma.project.findUnique({ where: { id: req.params.id } });
  if (!project) {
    return res.status(404).json({ success: false, message: 'Project not found' });
  }

  if (project.owner_id !== req.user.id) {
    return res.status(403).json({ success: false, message: 'Forbidden: only the owner can update' });
  }

  const allowedFields = ['title', 'description', 'deadline', 'target_event_id', 'visibility', 'cover_image'];
  const updateData = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updateData[field] = field === 'deadline' && req.body[field] ? new Date(req.body[field]) : req.body[field];
    }
  });
  updateData.updated_at = new Date();

  const updated = await prisma.project.update({ where: { id: req.params.id }, data: updateData });

  const { id, ...rest } = updated;
  res.status(200).json({ success: true, data: { _id: id, ...rest } });
});

exports.remove = asyncHandler(async (req, res) => {
  const project = await prisma.project.findUnique({ where: { id: req.params.id } });
  if (!project) {
    return res.status(404).json({ success: false, message: 'Project not found' });
  }

  if (project.owner_id !== req.user.id) {
    return res.status(403).json({ success: false, message: 'Forbidden: only the owner can delete' });
  }

  await prisma.project.delete({ where: { id: project.id } });

  res.status(200).json({ success: true, data: { message: 'Project deleted' } });
});

exports.getMembers = asyncHandler(async (req, res) => {
  const projectId = req.params.id;

  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) {
    return res.status(404).json({ success: false, message: 'Project not found' });
  }

  const membership = await prisma.projectMember.findUnique({
    where: { project_id_user_id: { project_id: projectId, user_id: req.user.id } },
  });

  const canAccess = !!membership || req.user.role === 'admin' || project.visibility === 'public';
  if (!canAccess) {
    return res.status(403).json({ success: false, message: 'Forbidden: not a project member' });
  }

  const members = await prisma.projectMember.findMany({
    where: { project_id: projectId },
    include: { user: { select: { id: true, email: true } } },
  });

  const userIds = members.map((m) => m.user_id);
  const profiles = await prisma.profile.findMany({
    where: { user_id: { in: userIds } },
    select: { user_id: true, display_name: true, avatar_url: true },
  });
  const profileMap = {};
  profiles.forEach((p) => { profileMap[p.user_id] = p; });

  const data = members.map((m) => {
    const { id, user, ...rest } = m;
    const profile = profileMap[m.user_id] || {};
    return {
      _id: id,
      ...rest,
      display_name: profile.display_name || 'Unknown',
      avatar_url: profile.avatar_url || '',
      email: user?.email || '',
    };
  });

  res.status(200).json({ success: true, data });
});

exports.invite = asyncHandler(async (req, res) => {
  const projectId = req.params.id;
  const { email, role } = req.body;

  if (!email) {
    return res.status(400).json({ success: false, message: 'Email is required' });
  }

  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) {
    return res.status(404).json({ success: false, message: 'Project not found' });
  }

  if (project.owner_id !== req.user.id) {
    return res.status(403).json({ success: false, message: 'Forbidden: only the owner can invite members' });
  }

  const invitedUser = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
  if (!invitedUser) {
    return res.status(404).json({ success: false, message: 'User not found with that email' });
  }

  const existing = await prisma.projectMember.findUnique({
    where: { project_id_user_id: { project_id: projectId, user_id: invitedUser.id } },
  });
  if (existing) {
    return res.status(409).json({ success: false, message: 'User is already a member of this project' });
  }

  const memberRole = role && ['member', 'viewer'].includes(role) ? role : 'member';

  const member = await prisma.projectMember.create({
    data: { project_id: projectId, user_id: invitedUser.id, role: memberRole },
  });

  await prisma.notification.create({
    data: {
      user_id: invitedUser.id,
      type: 'invited',
      payload: JSON.stringify({ project_id: projectId, message: 'You were invited to ' + project.title }),
    },
  });

  const { id, ...rest } = member;
  res.status(201).json({ success: true, data: { _id: id, ...rest } });
});

exports.removeMember = asyncHandler(async (req, res) => {
  const { id: projectId, userId } = req.params;

  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) {
    return res.status(404).json({ success: false, message: 'Project not found' });
  }

  if (project.owner_id !== req.user.id) {
    return res.status(403).json({ success: false, message: 'Forbidden: only the owner can remove members' });
  }

  if (userId === req.user.id) {
    return res.status(400).json({ success: false, message: 'Cannot remove yourself (the owner) from the project' });
  }

  const member = await prisma.projectMember.findUnique({
    where: { project_id_user_id: { project_id: projectId, user_id: userId } },
  });
  if (!member) {
    return res.status(404).json({ success: false, message: 'Member not found in this project' });
  }

  await prisma.projectMember.delete({
    where: { project_id_user_id: { project_id: projectId, user_id: userId } },
  });

  res.status(200).json({ success: true, data: { message: 'Member removed' } });
});
