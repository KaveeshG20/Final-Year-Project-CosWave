/**
 * Image search via Pexels API (free, 200 req/hour).
 * If PEXELS_API_KEY is not set, returns null for all image URLs.
 */

async function searchImage(query) {
  const apiKey = process.env.PEXELS_API_KEY;

  // Try Pexels if key is available
  if (apiKey) {
    try {
      const res = await fetch(
        `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=1&orientation=landscape`,
        { headers: { Authorization: apiKey } }
      );
      if (res.ok) {
        const data = await res.json();
        const url = data.photos?.[0]?.src?.medium;
        if (url) return url;
      }
    } catch {
      // fall through to fallback
    }
  }

  // Fallback: deterministic placeholder based on query hash
  const hash = query.split('').reduce((a, c) => ((a << 5) - a + c.charCodeAt(0)) | 0, 0);
  const idx = Math.abs(hash) % 1000;
  return `https://picsum.photos/seed/${idx}/400/250`;
}

async function fetchImagesForRecs(recommendations) {
  return Promise.all(
    recommendations.map(async (rec) => {
      const query = rec.image_query || rec.name;
      const image_url = await searchImage(query);
      return { ...rec, image_url };
    })
  );
}

module.exports = { searchImage, fetchImagesForRecs };
