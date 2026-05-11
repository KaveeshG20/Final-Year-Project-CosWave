/**
 * Meshy AI API client - image-to-3D generation.
 * Free tier: 200 credits/month at https://www.meshy.ai
 */

const MESHY_URL = 'https://api.meshy.ai/openapi/v1';

function getKey() {
  const key = process.env.MESHY_API_KEY;
  if (!key) throw new Error('MESHY_API_KEY not configured');
  return key;
}

async function createImageTo3DTask(imageBase64, mimeType) {
  const dataUri = `data:${mimeType};base64,${imageBase64}`;

  const res = await fetch(`${MESHY_URL}/image-to-3d`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${getKey()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      image_url: dataUri,
      // Speed-tuned: triangle (no quad remesh), no PBR maps, skip pre-processing.
      // Base color texture is kept (should_texture defaults to true).
      topology: 'triangle',
      enable_pbr: false,
      image_enhancement: false,
      should_remesh: true,
      target_polycount: 20000,
      target_formats: ['glb'],
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Meshy create task failed (${res.status}): ${err}`);
  }

  const data = await res.json();
  return data.result; // task ID string
}

async function getTaskStatus(taskId) {
  const res = await fetch(`${MESHY_URL}/image-to-3d/${taskId}`, {
    headers: { Authorization: `Bearer ${getKey()}` },
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Meshy get task failed (${res.status}): ${err}`);
  }

  return res.json();
}

module.exports = { createImageTo3DTask, getTaskStatus };
