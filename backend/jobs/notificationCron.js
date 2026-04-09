const cron = require('node-cron');
const prisma = require('../lib/prisma');

async function isDuplicate(userId, type, referenceId) {
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const existing = await prisma.notification.findFirst({
    where: {
      user_id: userId,
      type,
      reference_id: referenceId,
      created_at: { gte: twentyFourHoursAgo },
    },
  });
  return !!existing;
}

async function checkTaskDueSoon() {
  const now = new Date();
  const in24h = new Date(Date.now() + 24 * 60 * 60 * 1000);

  const tasks = await prisma.task.findMany({
    where: {
      due_date: { gte: now, lte: in24h },
      status: { not: 'done' },
      assigned_to: { not: null },
    },
  });

  for (const task of tasks) {
    const alreadyNotified = await isDuplicate(task.assigned_to, 'task_due', task.id);
    if (!alreadyNotified) {
      await prisma.notification.create({
        data: {
          user_id: task.assigned_to,
          type: 'task_due',
          payload: JSON.stringify({
            task_id: task.id,
            project_id: task.project_id,
            title: task.title,
            due_date: task.due_date,
            message: `Task "${task.title}" is due within 24 hours`,
          }),
          reference_id: task.id,
        },
      });
    }
  }
}

async function checkTasksOverdue() {
  const now = new Date();

  const tasks = await prisma.task.findMany({
    where: {
      due_date: { lt: now },
      status: { not: 'done' },
      assigned_to: { not: null },
    },
  });

  for (const task of tasks) {
    const alreadyNotified = await isDuplicate(task.assigned_to, 'task_overdue', task.id);
    if (!alreadyNotified) {
      await prisma.notification.create({
        data: {
          user_id: task.assigned_to,
          type: 'task_overdue',
          payload: JSON.stringify({
            task_id: task.id,
            project_id: task.project_id,
            title: task.title,
            due_date: task.due_date,
            message: `Task "${task.title}" is overdue`,
          }),
          reference_id: task.id,
        },
      });
    }
  }
}

async function checkProjectDeadlines() {
  const now = new Date();
  const in48h = new Date(Date.now() + 48 * 60 * 60 * 1000);

  const projects = await prisma.project.findMany({
    where: { deadline: { gte: now, lte: in48h } },
  });

  for (const project of projects) {
    const members = await prisma.projectMember.findMany({
      where: { project_id: project.id },
      select: { user_id: true },
    });

    for (const member of members) {
      const alreadyNotified = await isDuplicate(member.user_id, 'project_deadline', project.id);
      if (!alreadyNotified) {
        await prisma.notification.create({
          data: {
            user_id: member.user_id,
            type: 'project_deadline',
            payload: JSON.stringify({
              project_id: project.id,
              title: project.title,
              deadline: project.deadline,
              message: `Project "${project.title}" deadline is within 48 hours`,
            }),
            reference_id: project.id,
          },
        });
      }
    }
  }
}

async function checkEventDeadlines() {
  const now = new Date();
  const in48h = new Date(Date.now() + 48 * 60 * 60 * 1000);

  const events = await prisma.event.findMany({
    where: { registration_deadline: { gte: now, lte: in48h } },
  });

  for (const event of events) {
    const registrations = await prisma.registration.findMany({
      where: { event_id: event.id, status: 'registered' },
      select: { user_id: true },
    });

    for (const reg of registrations) {
      const alreadyNotified = await isDuplicate(reg.user_id, 'event_deadline', event.id);
      if (!alreadyNotified) {
        await prisma.notification.create({
          data: {
            user_id: reg.user_id,
            type: 'event_deadline',
            payload: JSON.stringify({
              event_id: event.id,
              title: event.title,
              registration_deadline: event.registration_deadline,
              event_datetime: event.event_datetime,
              message: `Event "${event.title}" registration deadline is within 48 hours`,
            }),
            reference_id: event.id,
          },
        });
      }
    }
  }
}

cron.schedule('0 * * * *', async () => {
  try {
    await checkTaskDueSoon();
    await checkTasksOverdue();
    await checkProjectDeadlines();
    await checkEventDeadlines();
    console.log('[cron] Notification check ran at', new Date().toISOString());
  } catch (err) {
    console.error('[cron] Error:', err.message);
  }
});
