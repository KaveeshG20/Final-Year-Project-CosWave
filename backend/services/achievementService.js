const prisma = require('../lib/prisma');
const { parseJson } = require('../lib/helpers');

const BADGE_CATALOG = [
  {
    slug: 'first-project',
    name: 'First Build',
    description: 'Created your first cosplay project.',
    icon: 'rocket',
    category: 'projects',
    points: 50,
    criteria_key: 'projects_owned',
    criteria_value: 1,
  },
  
  {
    slug: 'project-architect',
    name: 'Project Architect',
    description: 'Created 5 projects.',
    icon: 'layers',
    category: 'projects',
    points: 150,
    criteria_key: 'projects_owned',
    criteria_value: 5,
  },
  {
    slug: 'task-finisher',
    name: 'Task Finisher',
    description: 'Completed 10 assigned tasks.',
    icon: 'check-circle',
    category: 'tasks',
    points: 100,
    criteria_key: 'tasks_done',
    criteria_value: 10,
  },
  {
    slug: 'portfolio-starter',
    name: 'Portfolio Starter',
    description: 'Published your first portfolio item.',
    icon: 'image',
    category: 'portfolio',
    points: 60,
    criteria_key: 'portfolio_items',
    criteria_value: 1,
  },
  {
    slug: 'crowd-favorite',
    name: 'Crowd Favorite',
    description: 'Received 10 likes across your portfolio.',
    icon: 'heart',
    category: 'portfolio',
    points: 120,
    criteria_key: 'likes_received',
    criteria_value: 10,
  },
  {
    slug: 'community-member',
    name: 'Community Member',
    description: 'Registered for 3 events.',
    icon: 'calendar',
    category: 'community',
    points: 90,
    criteria_key: 'events_registered',
    criteria_value: 3,
  },
  {
    slug: 'profile-complete',
    name: 'Identity Ready',
    description: 'Completed your profile essentials.',
    icon: 'sparkles',
    category: 'profile',
    points: 80,
    criteria_key: 'profile_score',
    criteria_value: 4,
  },
];

async function getUserMetrics(userId) {
  const [projectsOwned, tasksDone, portfolioItems, eventRegistrations, likesReceived, profile] = await Promise.all([
    prisma.project.count({ where: { owner_id: userId } }),
    prisma.task.count({ where: { assigned_to: userId, status: 'done' } }),
    prisma.portfolioItem.count({ where: { user_id: userId } }),
    prisma.registration.count({ where: { user_id: userId, status: 'registered' } }),
    prisma.like.count({ where: { portfolioItem: { user_id: userId } } }),
    prisma.profile.findUnique({ where: { user_id: userId } }),
  ]);

  const parsedProfile = parseJson(profile, ['skills', 'social_links']);
  const profileScore =
    (parsedProfile?.bio?.trim() ? 1 : 0) +
    (parsedProfile?.avatar_url?.trim() ? 1 : 0) +
    (Array.isArray(parsedProfile?.skills) && parsedProfile.skills.length > 0 ? 1 : 0) +
    (parsedProfile?.experience_level ? 1 : 0);

  return {
    projects_owned: projectsOwned,
    tasks_done: tasksDone,
    portfolio_items: portfolioItems,
    events_registered: eventRegistrations,
    likes_received: likesReceived,
    profile_score: profileScore,
  };
}

function buildProgress(definitions, metrics, earnedBadgeSlugs) {
  return definitions.map((definition) => {
    const value = metrics[definition.criteria_key] || 0;
    return {
      _id: definition.slug,
      slug: definition.slug,
      name: definition.name,
      description: definition.description,
      icon: definition.icon,
      category: definition.category,
      points: definition.points,
      criteria_key: definition.criteria_key,
      criteria_value: definition.criteria_value,
      progress_value: value,
      progress_ratio: Math.min(1, value / Math.max(definition.criteria_value, 1)),
      is_earned: earnedBadgeSlugs.has(definition.slug),
    };
  });
}

async function awardAchievementsForUser(userId) {
  const [metrics, badgeNotifications] = await Promise.all([
    getUserMetrics(userId),
    prisma.notification.findMany({
      where: { user_id: userId, type: 'badge_earned' },
      select: { reference_id: true },
    }),
  ]);

  const definitions = BADGE_CATALOG;
  const earnedBadgeSlugs = new Set(badgeNotifications.map((entry) => entry.reference_id).filter(Boolean));
  const newAwards = [];

  for (const definition of definitions) {
    const metricValue = metrics[definition.criteria_key] || 0;
    const qualifies = metricValue >= definition.criteria_value;
    if (!qualifies || earnedBadgeSlugs.has(definition.slug)) {
      continue;
    }

    const existingNotif = await prisma.notification.findFirst({
      where: { user_id: userId, type: 'badge_earned', reference_id: definition.slug },
      select: { id: true },
    });

    if (!existingNotif) {
      await prisma.notification.create({
        data: {
          user_id: userId,
          type: 'badge_earned',
          payload: JSON.stringify({
            badge_slug: definition.slug,
            badge_name: definition.name,
            badge_icon: definition.icon,
            points: definition.points,
            message: `New badge unlocked: ${definition.name}`,
          }),
          reference_id: definition.slug,
        },
      });
      newAwards.push(definition.slug);
    }
    earnedBadgeSlugs.add(definition.slug);
  }

  const progress = buildProgress(definitions, metrics, earnedBadgeSlugs);
  const totalPoints = progress.filter((badge) => badge.is_earned).reduce((sum, badge) => sum + badge.points, 0);

  return {
    earned_count: progress.filter((badge) => badge.is_earned).length,
    total_count: progress.length,
    total_points: totalPoints,
    metrics,
    badges: progress,
    new_badges: newAwards.length,
  };
}

async function tryAwardAchievements(userId) {
  try {
    await awardAchievementsForUser(userId);
  } catch (error) {
    console.error('Achievement evaluation failed for user', userId, error.message);
  }
}

module.exports = { awardAchievementsForUser, tryAwardAchievements };
