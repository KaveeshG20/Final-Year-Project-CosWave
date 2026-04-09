const asyncHandler = require('../middleware/asyncHandler');
const prisma = require('../lib/prisma');

const search = asyncHandler(async (req, res) => {
  const { q, type = 'all' } = req.query;

  if (!q || !q.trim()) {
    return res.status(400).json({ success: false, message: 'Search query (q) is required' });
  }

  const searchTerm = q.trim();
  const results = [];

  if (type === 'user' || type === 'all') {
    const profiles = await prisma.profile.findMany({
      where: {
        OR: [
          { display_name: { contains: searchTerm } },
          { username: { contains: searchTerm } },
          { skills: { contains: searchTerm } },
        ],
      },
    });

    for (const p of profiles) {
      results.push({
        type: 'user',
        id: p.id,
        title: p.display_name,
        subtitle: '@' + p.username,
        image: p.avatar_url,
        link: '/profile/' + p.username,
      });
    }
  }

  if (type === 'portfolio' || type === 'all') {
    const items = await prisma.portfolioItem.findMany({
      where: {
        visibility: 'public',
        OR: [
          { title: { contains: searchTerm } },
          { tags: { contains: searchTerm } },
        ],
      },
    });

    for (const item of items) {
      let images = [];
      try { images = JSON.parse(item.images); } catch {}
      results.push({
        type: 'portfolio',
        id: item.id,
        title: item.title,
        subtitle: item.category,
        image: images.length > 0 ? images[0] : '',
        link: '/portfolio/' + item.id,
      });
    }
  }

  res.status(200).json({ success: true, data: results });
});

module.exports = { search };
