const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');
const { parseJson } = require('../lib/helpers');
const { tryAwardAchievements } = require('../services/achievementService');

const PORTFOLIO_JSON = ['tags', 'images'];

function formatItem(item) {
  if (!item) return null;
  const parsed = parseJson(item, PORTFOLIO_JSON);
  const { id, user, ...rest } = parsed;
  return { _id: id, ...rest };
}

function getRequesterId(req) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return null;
  try { return jwt.verify(token, process.env.JWT_SECRET).id; } catch { return null; }
}

const getAll = async (req, res) => {
  const { category, tag, search, userId } = req.query;
  const where = { visibility: 'public' };

  if (userId) where.user_id = userId;
  if (category) where.category = category;
  if (tag) where.tags = { contains: tag };

  if (search) {
    where.OR = [
      { title: { contains: search } },
      { tags: { contains: search } },
    ];
  }

  const items = await prisma.portfolioItem.findMany({
    where,
    orderBy: { created_at: 'desc' },
  });

  const userIds = [...new Set(items.map((i) => i.user_id))];
  const profiles = await prisma.profile.findMany({
    where: { user_id: { in: userIds } },
    select: { user_id: true, display_name: true, avatar_url: true, username: true },
  });
  const profileMap = {};
  for (const p of profiles) {
    profileMap[p.user_id] = { author_name: p.display_name, author_avatar: p.avatar_url, author_username: p.username };
  }

  const itemIds = items.map((i) => i.id);
  const likeCounts = await prisma.like.groupBy({
    by: ['portfolio_item_id'],
    where: { portfolio_item_id: { in: itemIds } },
    _count: true,
  });
  const likeCountMap = {};
  likeCounts.forEach((l) => { likeCountMap[l.portfolio_item_id] = l._count; });

  const requesterId = getRequesterId(req);
  let likedSet = new Set();
  if (requesterId) {
    const userLikes = await prisma.like.findMany({
      where: { user_id: requesterId, portfolio_item_id: { in: itemIds } },
      select: { portfolio_item_id: true },
    });
    likedSet = new Set(userLikes.map((l) => l.portfolio_item_id));
  }

  const data = items.map((item) => ({
    ...formatItem(item),
    ...(profileMap[item.user_id] || {}),
    like_count: likeCountMap[item.id] || 0,
    is_liked: likedSet.has(item.id),
  }));

  res.status(200).json({ success: true, data: { items: data, total: data.length } });
};

const getById = async (req, res) => {
  const item = await prisma.portfolioItem.findUnique({ where: { id: req.params.id } });

  if (!item) {
    return res.status(404).json({ success: false, message: 'Portfolio item not found' });
  }

  if (item.visibility === 'private') {
    const requesterId = getRequesterId(req);
    if (item.user_id !== requesterId) {
      return res.status(404).json({ success: false, message: 'Portfolio item not found' });
    }
  }

  const profile = await prisma.profile.findUnique({
    where: { user_id: item.user_id },
    select: { display_name: true, avatar_url: true, username: true },
  });

  const like_count = await prisma.like.count({ where: { portfolio_item_id: item.id } });

  const requesterId = getRequesterId(req);
  let is_liked = false;
  if (requesterId) {
    const existing = await prisma.like.findUnique({
      where: { user_id_portfolio_item_id: { user_id: requesterId, portfolio_item_id: item.id } },
    });
    is_liked = !!existing;
  }

  const data = {
    ...formatItem(item),
    author_name: profile?.display_name || null,
    author_avatar: profile?.avatar_url || null,
    author_username: profile?.username || null,
    like_count,
    is_liked,
  };

  res.status(200).json({ success: true, data });
};

const create = async (req, res) => {
  const { title, description, category, tags, images, visibility } = req.body;

  if (!title || !category) {
    return res.status(400).json({ success: false, message: 'Title and category are required' });
  }

  const item = await prisma.portfolioItem.create({
    data: {
      user_id: req.user.id,
      title,
      description: description || '',
      category,
      tags: JSON.stringify(tags || []),
      images: JSON.stringify(images || []),
      visibility: visibility || 'public',
    },
  });
  await tryAwardAchievements(req.user.id);

  res.status(201).json({ success: true, data: formatItem(item) });
};

const update = async (req, res) => {
  const item = await prisma.portfolioItem.findUnique({ where: { id: req.params.id } });

  if (!item) {
    return res.status(404).json({ success: false, message: 'Portfolio item not found' });
  }

  if (item.user_id !== req.user.id) {
    return res.status(403).json({ success: false, message: 'Not authorized to update this item' });
  }

  const { title, description, category, tags, images, visibility } = req.body;
  const updateData = {};
  if (title !== undefined) updateData.title = title;
  if (description !== undefined) updateData.description = description;
  if (category !== undefined) updateData.category = category;
  if (tags !== undefined) updateData.tags = JSON.stringify(tags);
  if (images !== undefined) updateData.images = JSON.stringify(images);
  if (visibility !== undefined) updateData.visibility = visibility;
  updateData.updated_at = new Date();

  const updated = await prisma.portfolioItem.update({ where: { id: req.params.id }, data: updateData });

  res.status(200).json({ success: true, data: formatItem(updated) });
};

const remove = async (req, res) => {
  const item = await prisma.portfolioItem.findUnique({ where: { id: req.params.id } });

  if (!item) {
    return res.status(404).json({ success: false, message: 'Portfolio item not found' });
  }

  if (item.user_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized to delete this item' });
  }

  await prisma.portfolioItem.delete({ where: { id: req.params.id } });

  res.status(200).json({ success: true, data: { message: 'Portfolio item deleted' } });
};

const toggleLike = async (req, res) => {
  const itemId = req.params.id;
  const userId = req.user.id;

  const item = await prisma.portfolioItem.findUnique({ where: { id: itemId } });
  if (!item) {
    return res.status(404).json({ success: false, message: 'Portfolio item not found' });
  }

  const existing = await prisma.like.findUnique({
    where: { user_id_portfolio_item_id: { user_id: userId, portfolio_item_id: itemId } },
  });

  if (existing) {
    await prisma.like.delete({
      where: { user_id_portfolio_item_id: { user_id: userId, portfolio_item_id: itemId } },
    });
  } else {
    await prisma.like.create({ data: { user_id: userId, portfolio_item_id: itemId } });
  }

  const like_count = await prisma.like.count({ where: { portfolio_item_id: itemId } });
  await tryAwardAchievements(item.user_id);
  res.status(200).json({ success: true, data: { liked: !existing, like_count } });
};

module.exports = { getAll, getById, create, update, remove, toggleLike };
