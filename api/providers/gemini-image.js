const defaultEndpoint = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const allowedMimeTypes = new Set(['image/png', 'image/jpeg', 'image/webp']);
const maxImageBytes = 12 * 1024 * 1024;

function getGeminiEndpoint() {
  try {
    const endpoint = new URL(process.env.AI_API_URL || defaultEndpoint);
    if (endpoint.protocol === 'https:' && endpoint.hostname === 'generativelanguage.googleapis.com' &&
        endpoint.pathname === '/v1beta/interactions' && !endpoint.username && !endpoint.password &&
        !endpoint.search && !endpoint.hash) return endpoint;
  } catch {
    return null;
  }
  return null;
}

export function getGeminiImageReadiness() {
  const configured = process.env.AI_PROVIDER === 'gemini' &&
    Boolean(process.env.AI_API_KEY) &&
    Boolean(process.env.AI_MODEL) &&
    Boolean(getGeminiEndpoint());
  return {
    configured,
    enabled: configured && process.env.AI_GENERATION_ENABLED === 'true',
  };
}

export async function generateGeminiImage(prompt) {
  if (process.env.AI_PROVIDER !== 'gemini' || !process.env.AI_API_KEY || !process.env.AI_MODEL) {
    const error = new Error('Gemini image generation is not configured on the server.');
    error.status = 503;
    throw error;
  }

  const endpoint = getGeminiEndpoint();
  if (!endpoint) {
    const error = new Error('Gemini API URL must be the official Google Interactions endpoint.');
    error.status = 503;
    throw error;
  }
  if (process.env.AI_GENERATION_ENABLED !== 'true') {
    const error = new Error('Gemini image generation is not enabled on the server.');
    error.status = 503;
    throw error;
  }

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': process.env.AI_API_KEY,
        'Api-Revision': '2026-05-20',
      },
      body: JSON.stringify({
        model: process.env.AI_MODEL,
        input: [{ type: 'text', text: prompt }],
      }),
      signal: AbortSignal.timeout(90000),
    });
  } catch (cause) {
    const error = new Error('Could not reach the Gemini API.');
    error.status = 502;
    error.cause = cause;
    throw error;
  }

  let result;
  try {
    result = await response.json();
  } catch {
    const error = new Error('Gemini returned a response that was not valid JSON.');
    error.status = 502;
    throw error;
  }
  if (!response.ok) {
    const error = new Error(`Gemini image generation failed with HTTP ${response.status}.`);
    error.status = 502;
    throw error;
  }

  const outputImage = result.output_image || result.outputImage;
  const imageData = outputImage?.data;
  const mimeType = outputImage?.mime_type || outputImage?.mimeType || 'image/png';
  if (typeof imageData !== 'string' || !allowedMimeTypes.has(mimeType) ||
      imageData.length > Math.ceil(maxImageBytes * 4 / 3) ||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(imageData)) {
    const error = new Error('Gemini did not return a supported image. Check that AI_MODEL supports image generation.');
    error.status = 502;
    throw error;
  }

  const bytes = Buffer.from(imageData, 'base64');
  if (!bytes.length || bytes.length > maxImageBytes) {
    const error = new Error('The generated image exceeded the supported size limit.');
    error.status = 502;
    throw error;
  }
  return { bytes, mimeType };
}
