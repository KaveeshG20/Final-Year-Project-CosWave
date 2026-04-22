const asyncHandler = require('../middleware/asyncHandler');
const prisma = require('../lib/prisma');
const { awardAchievementsForUser } = require('../services/achievementService');

const getMine = asyncHandler(async (req, res) => {
  const data = await awardAchievementsForUser(req.user.id);
  res.status(200).json({ success: true, data });
});

const getByUsername = asyncHandler(async (req, res) => {
  const profile = await prisma.profile.findUnique({
    where: { username: req.params.username },
    select: { user_id: true, visibility: true },
  });

  if (!profile) {
    return res.status(404).json({ success: false, message: 'Profile not found' });
  }

  if (profile.visibility === 'private') {
    return res.status(404).json({ success: false, message: 'Profile not found' });
  }

  const data = await awardAchievementsForUser(profile.user_id);
  res.status(200).json({ success: true, data });
});

const recompute = asyncHandler(async (req, res) => {
  const targetUserId = req.body?.user_id || req.user.id;
  const data = await awardAchievementsForUser(targetUserId);
  res.status(200).json({ success: true, data });
});

module.exports = { getMine, getByUsername, recompute };
