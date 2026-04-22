const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');
const { parseJson } = require('../lib/helpers');
const { tryAwardAchievements } = require('../services/achievementService');

const PROFILE_JSON = ['skills', 'social_links'];

function formatProfile(profile) {
  if (!profile) return null;
  const parsed = parseJson(profile, PROFILE_JSON);
  const { id, user, ...rest } = parsed;
  return { _id: id, ...rest, email: user?.email || null };
}

const getAll = async (req, res) => {
  const profiles = await prisma.profile.findMany({
    where: { visibility: 'public' },
    include: { user: { select: { email: true } } },
  });

  res.status(200).json({ success: true, data: profiles.map(formatProfile) });
};

const getByUsername = async (req, res) => {
  const profile = await prisma.profile.findUnique({
    where: { username: req.params.username },
    include: { user: { select: { email: true } } },
  });

  if (!profile) {
    return res.status(404).json({ success: false, message: 'Profile not found' });
  }

  if (profile.visibility === 'private') {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    let requesterId = null;
    if (token) {
      try { requesterId = jwt.verify(token, process.env.JWT_SECRET).id; } catch {}
    }
    if (profile.user_id !== requesterId) {
      return res.status(404).json({ success: false, message: 'Profile not found' });
    }
  }

  res.status(200).json({ success: true, data: formatProfile(profile) });
};

const getMe = async (req, res) => {
  const profile = await prisma.profile.findUnique({
    where: { user_id: req.user.id },
    include: { user: { select: { email: true } } },
  });

  if (!profile) {
    return res.status(404).json({ success: false, message: 'Profile not found' });
  }

  res.status(200).json({ success: true, data: formatProfile(profile) });
};

const updateProfile = async (req, res) => {
  const { bio, skills, experience_level, social_links, display_name, visibility } = req.body;

  const profile = await prisma.profile.findUnique({ where: { user_id: req.user.id } });
  if (!profile) {
    return res.status(404).json({ success: false, message: 'Profile not found' });
  }

  const updateData = {};
  if (bio !== undefined) updateData.bio = bio;
  if (skills !== undefined) updateData.skills = JSON.stringify(skills);
  if (experience_level !== undefined) updateData.experience_level = experience_level;
  if (social_links !== undefined) updateData.social_links = JSON.stringify(social_links);
  if (display_name !== undefined) updateData.display_name = display_name;
  if (visibility !== undefined) updateData.visibility = visibility;
  updateData.updated_at = new Date();

  const updated = await prisma.profile.update({
    where: { user_id: req.user.id },
    data: updateData,
  });
  await tryAwardAchievements(req.user.id);

  res.status(200).json({ success: true, data: formatProfile({ ...updated, user: null }) });
};

const uploadAvatar = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }

  const avatar_url = `/uploads/${req.file.filename}`;

  const profile = await prisma.profile.findUnique({ where: { user_id: req.user.id } });
  if (!profile) {
    return res.status(404).json({ success: false, message: 'Profile not found' });
  }

  await prisma.profile.update({
    where: { user_id: req.user.id },
    data: { avatar_url, updated_at: new Date() },
  });
  await tryAwardAchievements(req.user.id);

  res.status(200).json({ success: true, data: { avatar_url } });
};

module.exports = { getAll, getByUsername, getMe, updateProfile, uploadAvatar };
