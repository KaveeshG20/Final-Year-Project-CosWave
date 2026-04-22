const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');
const { tryAwardAchievements } = require('../services/achievementService');

const slugify = (name) =>
  name.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

const generateUniqueUsername = async (displayName) => {
  const base = slugify(displayName);
  const existing = await prisma.profile.findUnique({ where: { username: base } });
  if (!existing) return base;

  let username;
  let attempts = 0;
  do {
    const suffix = Math.floor(1000 + Math.random() * 9000);
    username = `${base}-${suffix}`;
    attempts++;
  } while ((await prisma.profile.findUnique({ where: { username } })) && attempts < 20);

  return username;
};

const signToken = (user) =>
  jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

const register = async (req, res) => {
  const { email, password, display_name } = req.body;

  if (!email || !password || !display_name) {
    return res.status(400).json({ success: false, message: 'Email, password, and display_name are required' });
  }

  const existingUser = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existingUser) {
    return res.status(409).json({ success: false, message: 'Email already registered' });
  }

  const password_hash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: { email: email.toLowerCase(), password_hash },
  });

  const username = await generateUniqueUsername(display_name);
  await prisma.profile.create({
    data: { user_id: user.id, username, display_name, avatar_url: '' },
  });
  await tryAwardAchievements(user.id);

  const token = signToken(user);

  res.status(201).json({
    success: true,
    data: {
      token,
      user: {
        _id: user.id,
        email: user.email,
        role: user.role,
        is_suspended: false,
        created_at: user.created_at,
      },
    },
  });
};

const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  if (user.is_suspended) {
    return res.status(403).json({ success: false, message: 'Account is suspended' });
  }

  const token = signToken(user);

  res.status(200).json({
    success: true,
    data: {
      token,
      user: {
        _id: user.id,
        email: user.email,
        role: user.role,
        is_suspended: user.is_suspended,
        created_at: user.created_at,
      },
    },
  });
};

const getMe = async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { id: true, email: true, role: true, is_suspended: true, created_at: true },
  });

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  res.status(200).json({
    success: true,
    data: {
      user: {
        _id: user.id,
        email: user.email,
        role: user.role,
        is_suspended: user.is_suspended,
        created_at: user.created_at,
      },
    },
  });
};

module.exports = { register, login, getMe };
