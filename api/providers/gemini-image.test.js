import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { generateGeminiImage, getGeminiImageReadiness } from './gemini-image.js';

const originalEnv = {
  AI_PROVIDER: process.env.AI_PROVIDER,
  AI_API_KEY: process.env.AI_API_KEY,
  AI_API_URL: process.env.AI_API_URL,
  AI_MODEL: process.env.AI_MODEL,
  AI_GENERATION_ENABLED: process.env.AI_GENERATION_ENABLED,
};
const originalFetch = globalThis.fetch;

afterEach(() => {
  for (const [key, value] of Object.entries(originalEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  globalThis.fetch = originalFetch;
});

test('Gemini readiness requires server credentials and explicit enablement', () => {
  process.env.AI_PROVIDER = 'gemini';
  process.env.AI_API_KEY = 'test-key';
  process.env.AI_MODEL = 'gemini-nano-banana-3';
  process.env.AI_GENERATION_ENABLED = 'false';

  assert.deepEqual(getGeminiImageReadiness(), { configured: true, enabled: false });
});

test('Gemini image response is decoded and API key stays in the server request header', async () => {
  process.env.AI_PROVIDER = 'gemini';
  process.env.AI_API_KEY = 'test-key';
  process.env.AI_MODEL = 'gemini-nano-banana-3';
  process.env.AI_GENERATION_ENABLED = 'true';
  process.env.AI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/interactions';
  const image = Buffer.from('test image').toString('base64');
  globalThis.fetch = async (url, options) => {
    assert.equal(url.toString(), process.env.AI_API_URL);
    assert.equal(options.headers['x-goog-api-key'], 'test-key');
    assert.equal(JSON.parse(options.body).model, 'gemini-nano-banana-3');
    return new Response(JSON.stringify({
      output_image: { data: image, mime_type: 'image/png' },
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };

  const generated = await generateGeminiImage('A circuit board illustration');
  assert.equal(generated.mimeType, 'image/png');
  assert.deepEqual(generated.bytes, Buffer.from('test image'));
});

test('Gemini connector refuses non-Google API hosts', async () => {
  process.env.AI_PROVIDER = 'gemini';
  process.env.AI_API_KEY = 'test-key';
  process.env.AI_MODEL = 'gemini-nano-banana-3';
  process.env.AI_GENERATION_ENABLED = 'true';
  process.env.AI_API_URL = 'https://example.test/generate';
  globalThis.fetch = async () => {
    throw new Error('Fetch must not be called for a disallowed host.');
  };

  await assert.rejects(generateGeminiImage('A circuit board illustration'), {
    status: 503,
    message: 'Gemini API URL must be the official Google Interactions endpoint.',
  });
});
