const asyncHandler = require('../middleware/asyncHandler');
const prisma = require('../lib/prisma');
const { parseJson } = require('../lib/helpers');
const { fetchImagesForRecs } = require('../lib/imageSearch');
const dataset = require('../data/ai-dataset.json');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

const SYSTEM_PROMPT = `You are CosWave AI — an expert cosplay crafting assistant with deep knowledge of materials, fabrication, and costume design.

Your job: Given a character description or cosplay idea, provide ACCURATE, SPECIFIC, and ACTIONABLE recommendations for materials, tools, and techniques needed to build this cosplay.

Return ONLY a valid JSON array (no markdown, no code fences, no explanation text outside the array).
Each element must have exactly these fields:
- "rank": number (1 = most relevant)
- "category": one of "material", "tool", "technique"
- "name": string (specific, real-world item name — e.g. "2mm EVA Foam Sheets" not just "foam", "Worbla Finest Art thermoplastic" not just "thermoplastic")
- "explanation": string (1-2 sentences: what it's for in THIS specific cosplay and why it's important)
- "steps": array of strings (3-5 clear step-by-step instructions for how to use this item/technique in this cosplay. Each step should be a single actionable sentence.)
- "score": number (relevance score 1-10, 10 = essential)
- "estimated_cost": string (approximate price range in USD, e.g. "$5-15", "$20-40")
- "difficulty": one of "beginner", "intermediate", "advanced"
- "pro_tip": string (one expert tip that makes a real difference)

Return EXACTLY 6 recommendations sorted by relevance. Include a good mix:
- 2-3 specific materials (fabrics, foams, paints, adhesives)
- 1-2 tools (specific brand/type when possible)
- 1-2 techniques (with step-by-step guidance)

Here is your cosplay crafting knowledge base for reference:
${JSON.stringify(dataset, null, 0)}

Critical rules:
- Be SPECIFIC to the character described — analyze their outfit, armor, weapons, accessories, hair, and makeup
- Name REAL products and brands (Worbla, Kwik Seal, Plasti Dip, Mod Podge, etc.)
- Steps must be ACTIONABLE and SPECIFIC: "Cut 2mm EVA foam to pattern shape using a sharp craft knife" not "Cut the foam"
- Include finishing techniques (painting, weathering, sealing)
- Consider the FULL costume: base clothing, armor/accessories, wig/hair, makeup, props
- ONLY return the JSON array, nothing else`;

const recommend = asyncHandler(async (req, res) => {
  const { input_text, input_image_url } = req.body;

  if (!input_text || !input_text.trim()) {
    return res.status(400).json({ success: false, message: 'input_text is required' });
  }

  let recommendations;

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const parts = [];
    parts.push({ text: `${SYSTEM_PROMPT}\n\nUser request: ${input_text}` });

    if (input_image_url) {
      parts.push({ text: `\nReference image URL provided: ${input_image_url}\nConsider visual elements from this reference when recommending materials and techniques.` });
    }

    const result = await model.generateContent(parts);
    const text = result.response.text().trim();

    // Strip markdown code fences if the model wraps them
    const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
    recommendations = JSON.parse(cleaned);

    if (!Array.isArray(recommendations)) {
      throw new Error('Response is not an array');
    }

    recommendations = recommendations.slice(0, 6).map((rec, i) => ({
      rank: rec.rank || i + 1,
      category: ['material', 'tool', 'technique'].includes(rec.category) ? rec.category : 'material',
      name: String(rec.name || 'Unknown'),
      explanation: String(rec.explanation || ''),
      steps: Array.isArray(rec.steps) ? rec.steps.map(String) : [],
      score: Number(rec.score) || 5,
      estimated_cost: String(rec.estimated_cost || ''),
      difficulty: ['beginner', 'intermediate', 'advanced'].includes(rec.difficulty) ? rec.difficulty : 'beginner',
      pro_tip: String(rec.pro_tip || ''),
    }));
  } catch (aiError) {
    console.error('Gemini API error, falling back to keyword matching:', aiError.message);
    recommendations = keywordFallback(input_text);
  }

  const saved = await prisma.aIRecommendation.create({
    data: {
      user_id: req.user.id,
      input_text,
      output: JSON.stringify(recommendations),
    },
  });

  const { id, ...rest } = saved;
  res.status(200).json({
    success: true,
    data: { _id: id, ...rest, output: recommendations },
  });
});

/* ---------- keyword fallback (used when Gemini is unavailable) ---------- */
function keywordFallback(input_text) {
  const tokens = input_text
    .toLowerCase()
    .split(/[\s,.;:!?'"()\-_/\\]+/)
    .filter((t) => t.length >= 3);

  const materialScores = {};
  const toolScores = {};
  const matchedKeywords = [];

  for (const token of tokens) {
    if (dataset.keywords[token]) {
      const entry = dataset.keywords[token];
      matchedKeywords.push(token);
      for (const mat of entry.materials) {
        materialScores[mat] = (materialScores[mat] || 0) + entry.weight;
      }
      for (const tool of entry.tools) {
        toolScores[tool] = (toolScores[tool] || 0) + entry.weight;
      }
    }
  }

  let recommendations = [];

  if (matchedKeywords.length === 0) {
    recommendations = [
      { category: 'material', name: 'EVA foam', explanation: dataset.techniques['EVA foam'] || '', score: 5, image_query: 'EVA foam sheets' },
      { category: 'tool', name: 'Heat gun', explanation: dataset.techniques['Heat gun'] || '', score: 5, image_query: 'heat gun tool' },
      { category: 'material', name: 'Contact cement', explanation: dataset.techniques['Contact cement'] || '', score: 4, image_query: 'contact cement glue' },
      { category: 'tool', name: 'X-Acto knife', explanation: 'Essential precision cutting tool for foam and cardstock.', score: 4, image_query: 'precision craft knife' },
      { category: 'material', name: 'Acrylic paint', explanation: 'Versatile paint for finishing props and armor pieces.', score: 3, image_query: 'acrylic paint bottles' },
    ].map((d, i) => ({ rank: i + 1, ...d }));
  } else {
    for (const [name, score] of Object.entries(materialScores)) {
      recommendations.push({ category: 'material', name, explanation: dataset.techniques[name] || '', score, image_query: name });
    }
    for (const [name, score] of Object.entries(toolScores)) {
      recommendations.push({ category: 'tool', name, explanation: dataset.techniques[name] || '', score, image_query: name });
    }
    for (const [name] of Object.entries(materialScores)) {
      if (dataset.techniques[name]) {
        recommendations.push({
          category: 'technique',
          name: name + ' technique',
          explanation: dataset.techniques[name],
          score: materialScores[name] * 0.8,
          image_query: name + ' crafting',
        });
      }
    }
    recommendations.sort((a, b) => b.score - a.score);
    recommendations = recommendations.slice(0, 6).map((r, i) => ({ rank: i + 1, ...r }));
  }

  return recommendations;
}

const getHistory = asyncHandler(async (req, res) => {
  const history = await prisma.aIRecommendation.findMany({
    where: { user_id: req.user.id },
    orderBy: { created_at: 'desc' },
  });

  const data = history.map((h) => {
    const { id, ...rest } = parseJson(h, ['output']);
    return { _id: id, ...rest };
  });

  res.status(200).json({ success: true, data });
});

/* ---------- chatbot ---------- */

const CHAT_SYSTEM = `You are CosWave AI Assistant — a friendly, knowledgeable cosplay expert chatbot for the CosWave platform (a Sri Lankan cosplay community).

You help users with:
- Cosplay crafting advice (materials, tools, techniques)
- Character costume breakdowns
- Tips for beginners and advanced cosplayers
- Fabric selection, armor building, prop making, wig styling, makeup
- Event preparation and photography tips
- Budget-friendly cosplay solutions

Rules:
- Keep responses concise (2-4 sentences unless the user asks for detail)
- Be encouraging and supportive
- Give specific, actionable advice with real product names when relevant
- If asked about non-cosplay topics, politely redirect to cosplay-related help
- Use casual, friendly tone`;

const chat = asyncHandler(async (req, res) => {
  const { message, history } = req.body;
  if (!message || typeof message !== 'string') {
    return res.status(400).json({ success: false, message: 'Message is required' });
  }

  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  const contents = [];

  // Add conversation history
  if (Array.isArray(history)) {
    for (const msg of history.slice(-10)) {
      contents.push({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }],
      });
    }
  }

  // Add current message
  contents.push({ role: 'user', parts: [{ text: message }] });

  try {
    const result = await model.generateContent({
      contents,
      systemInstruction: { parts: [{ text: CHAT_SYSTEM }] },
    });

    const reply = result.response.text();

    res.status(200).json({
      success: true,
      data: { reply },
    });
  } catch (err) {
    console.error('Chat error:', err.message);
    res.status(500).json({
      success: false,
      message: 'AI chat unavailable. Please try again later.',
    });
  }
});

module.exports = { recommend, getHistory, chat };
