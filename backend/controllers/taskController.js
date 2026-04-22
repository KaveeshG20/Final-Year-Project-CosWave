const asyncHandler = require('../middleware/asyncHandler');
const prisma = require('../lib/prisma');
const { tryAwardAchievements } = require('../services/achievementService');

async function getMembership(projectId, userId) {
  return prisma.projectMember.findUnique({
    where: { project_id_user_id: { project_id: projectId, user_id: userId } },
  });
}

exports.getByProject = asyncHandler(async (req, res) => {
  const { projectId } = req.params;

  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) {
    return res.status(404).json({ success: false, message: 'Project not found' });
  }

  const membership = await getMembership(projectId, req.user.id);
  if (!membership && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Forbidden: not a project member' });
  }

  const tasks = await prisma.task.findMany({ where: { project_id: projectId } });

  const assigneeIds = [...new Set(tasks.filter((t) => t.assigned_to).map((t) => t.assigned_to))];
  const profiles = await prisma.profile.findMany({
    where: { user_id: { in: assigneeIds } },
    select: { user_id: true, display_name: true, avatar_url: true },
  });
  const profileMap = {};
  profiles.forEach((p) => { profileMap[p.user_id] = p; });

  const data = tasks.map((t) => {
    const { id, ...rest } = t;
    const profile = t.assigned_to ? profileMap[t.assigned_to] : null;
    return {
      _id: id,
      ...rest,
      assignee_name: profile ? profile.display_name : null,
      assignee_avatar: profile ? profile.avatar_url : null,
    };
  });

  res.status(200).json({ success: true, data });
});

exports.create = asyncHandler(async (req, res) => {
  const { projectId } = req.params;

  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) {
    return res.status(404).json({ success: false, message: 'Project not found' });
  }

  const membership = await getMembership(projectId, req.user.id);
  if (!membership) {
    return res.status(403).json({ success: false, message: 'Forbidden: not a project member' });
  }
  if (membership.role === 'viewer') {
    return res.status(403).json({ success: false, message: 'Forbidden: viewers cannot create tasks' });
  }

  const { title, description, status, due_date, assigned_to } = req.body;

  const task = await prisma.task.create({
    data: {
      project_id: projectId,
      title,
      description,
      status,
      due_date: due_date ? new Date(due_date) : null,
      assigned_to: assigned_to || null,
      created_by: req.user.id,
    },
  });

  if (assigned_to && assigned_to !== req.user.id) {
    await prisma.notification.create({
      data: {
        user_id: assigned_to,
        type: 'task_assigned',
        payload: JSON.stringify({ task_id: task.id, project_id: projectId, message: `You were assigned: ${title}` }),
        reference_id: task.id,
      },
    });
  }
  await tryAwardAchievements(req.user.id);

  const { id, ...rest } = task;
  res.status(201).json({ success: true, data: { _id: id, ...rest } });
});

exports.update = asyncHandler(async (req, res) => {
  const task = await prisma.task.findUnique({ where: { id: req.params.taskId } });
  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found' });
  }

  const project = await prisma.project.findUnique({ where: { id: task.project_id } });
  if (!project) {
    return res.status(404).json({ success: false, message: 'Parent project not found' });
  }

  const isOwner = project.owner_id === req.user.id;
  const membership = await getMembership(task.project_id, req.user.id);

  if (!isOwner && !membership) {
    return res.status(403).json({ success: false, message: 'Forbidden: not a project member' });
  }
  if (!isOwner && membership && membership.role === 'viewer') {
    return res.status(403).json({ success: false, message: 'Forbidden: viewers cannot update tasks' });
  }

  const previousAssignee = task.assigned_to;

  const updateData = {};
  const allowedFields = ['title', 'description', 'status', 'due_date', 'assigned_to'];
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      if (field === 'due_date') {
        updateData[field] = req.body[field] ? new Date(req.body[field]) : null;
      } else if (field === 'assigned_to') {
        updateData[field] = req.body[field] || null;
      } else {
        updateData[field] = req.body[field];
      }
    }
  });
  updateData.updated_at = new Date();

  const updated = await prisma.task.update({ where: { id: req.params.taskId }, data: updateData });

  const newAssignee = updated.assigned_to;
  if (newAssignee && newAssignee !== previousAssignee && newAssignee !== req.user.id) {
    await prisma.notification.create({
      data: {
        user_id: newAssignee,
        type: 'task_assigned',
        payload: JSON.stringify({ task_id: updated.id, project_id: updated.project_id, message: `You were assigned: ${updated.title}` }),
        reference_id: updated.id,
      },
    });
  }
  await tryAwardAchievements(req.user.id);
  if (updated.assigned_to) {
    await tryAwardAchievements(updated.assigned_to);
  }

  const { id, ...rest } = updated;
  res.status(200).json({ success: true, data: { _id: id, ...rest } });
});

exports.remove = asyncHandler(async (req, res) => {
  const task = await prisma.task.findUnique({ where: { id: req.params.taskId } });
  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found' });
  }

  const membership = await prisma.projectMember.findFirst({
    where: { project_id: task.project_id, user_id: req.user.id, role: 'owner' },
  });

  if (!membership) {
    return res.status(403).json({ success: false, message: 'Forbidden: only the project owner can delete tasks' });
  }

  await prisma.task.delete({ where: { id: task.id } });

  res.status(200).json({ success: true, data: { message: 'Task deleted' } });
});
