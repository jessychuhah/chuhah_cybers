import 'dotenv/config';
import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createStudioStore } from './studio-store.js';
import { generateGeminiImage, getGeminiImageReadiness } from './providers/gemini-image.js';

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 3001);
const allowedOrigins = (process.env.CORS_ORIGINS || process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
const maxBodyBytes = 1000000;
const maxFileContentLength = 200000;
const aiRateWindowMs = Number(process.env.AI_RATE_LIMIT_WINDOW_MS || 900000);
const aiRateLimit = Number(process.env.AI_RATE_LIMIT_MAX_REQUESTS || 3);
const studioModes = new Set([
  'FPGA & Digital Logic',
  'PCB & Circuit Schematics',
  'Embedded Firmware (C++)',
  '2D/3D CAD & UI Graphics',
  'Oscilloscope & Diagnostics',
]);
const fileCategories = new Set(['hardware', 'software', 'assets']);
const fileLanguages = new Set(['cpp', 'css', 'html', 'javascript', 'json', 'markdown', 'svg', 'text', 'verilog']);
const rateWindowMs = Number(process.env.RATE_LIMIT_WINDOW_MS || 900000);
const rateLimit = Number(process.env.RATE_LIMIT_MAX_REQUESTS || 100);
const requestsByAddress = new Map();
const aiRequestsByAddress = new Map();
const store = createStudioStore({ rootDirectory: root });

function send(response, status, body) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  response.end(JSON.stringify(body));
}

async function readJson(request) {
  const chunks = [];
  let bytes = 0;
  for await (const chunk of request) {
    bytes += chunk.length;
    if (bytes > maxBodyBytes) {
      const error = new Error('Request body is too large.');
      error.status = 413;
      throw error;
    }
    chunks.push(chunk);
  }
  let body;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    const error = new Error('Request body must be valid JSON.');
    error.status = 400;
    throw error;
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    const error = new Error('Request body must be a JSON object.');
    error.status = 400;
    throw error;
  }
  return body;
}

function isValidWorkspaceId(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function isValidStudioFile(body) {
  return typeof body.name === 'string' &&
    body.name.trim().length > 0 &&
    body.name.length <= 120 &&
    !/[\\/:*?"<>|\u0000-\u001f]/.test(body.name) &&
    fileCategories.has(body.category) &&
    fileLanguages.has(body.language) &&
    typeof body.content === 'string' &&
    body.content.length <= maxFileContentLength;
}

function studioFile(id, body) {
  return {
    id,
    name: body.name.trim(),
    category: body.category,
    language: body.language,
    content: body.content,
  };
}

function limitRequests(request, response) {
  const address = request.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const entry = requestsByAddress.get(address);
  if (!entry || now - entry.startedAt >= rateWindowMs) {
    requestsByAddress.set(address, { startedAt: now, count: 1 });
    return false;
  }
  entry.count += 1;
  if (entry.count <= rateLimit) return false;
  send(response, 429, { error: 'Too many requests. Please try again later.' });
  return true;
}

function limitAiRequests(request, response) {
  const address = request.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const entry = aiRequestsByAddress.get(address);
  if (!entry || now - entry.startedAt >= aiRateWindowMs) {
    aiRequestsByAddress.set(address, { startedAt: now, count: 1 });
    return false;
  }
  entry.count += 1;
  if (entry.count <= aiRateLimit) return false;
  send(response, 429, { error: 'Image generation limit reached. Try again later.' });
  return true;
}

const server = createServer(async (request, response) => {
  const origin = request.headers.origin;
  if (origin && !allowedOrigins.includes(origin)) {
    send(response, 403, { error: 'Origin is not allowed.' });
    return;
  }
  if (origin) {
    response.setHeader('Access-Control-Allow-Origin', origin);
    response.setHeader('Vary', 'Origin');
  }
  if (request.method === 'OPTIONS') {
    response.writeHead(204, {
      'Access-Control-Allow-Origin': origin || allowedOrigins[0] || 'null',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin',
    });
    response.end();
    return;
  }
  if (limitRequests(request, response)) return;

  const url = new URL(request.url || '/', 'http://localhost');
  const workspaceRoute = url.pathname.match(/^\/api\/studio\/workspaces\/([0-9a-f-]+)$/i);
  const workspaceAssetsRoute = url.pathname.match(/^\/api\/studio\/workspaces\/([0-9a-f-]+)\/assets$/i);
  const workspaceFilesRoute = url.pathname.match(/^\/api\/studio\/workspaces\/([0-9a-f-]+)\/files$/i);
  const workspaceFileRoute = url.pathname.match(/^\/api\/studio\/workspaces\/([0-9a-f-]+)\/files\/([a-z0-9._-]+)$/i);

  try {
    if (request.method === 'GET' && url.pathname === '/api/health') {
      const databaseConfigured = store.persistence === 'postgres';
      const aiReadiness = getGeminiImageReadiness();
      const hardwareConfigured = Boolean(process.env.IOT_API_URL && process.env.IOT_API_KEY);
      let storageConnected = true;
      try {
        await store.check();
      } catch (error) {
        storageConnected = false;
        console.error('Studio storage health check failed:', error);
      }
      send(response, 200, {
        status: storageConnected ? 'online' : 'degraded',
        persistence: store.persistence,
        integrations: {
          database: { configured: databaseConfigured, available: databaseConfigured && storageConnected },
          generativeAi: { configured: aiReadiness.configured, available: aiReadiness.enabled },
          fpgaCompiler: { configured: false, available: false },
          hardwareTelemetry: { configured: hardwareConfigured, available: false },
        },
      });
      return;
    }

    if (request.method === 'GET' && url.pathname === '/api/ready') {
      try {
        await store.check();
        send(response, 200, { status: 'ready', persistence: store.persistence });
      } catch (error) {
        console.error('Studio readiness check failed:', error);
        send(response, 503, { status: 'not_ready', persistence: store.persistence });
      }
      return;
    }

    if (request.method === 'POST' && url.pathname === '/api/studio/workspaces') {
      const body = await readJson(request);
      if (typeof body.title !== 'string' || body.title.trim().length === 0 || body.title.length > 120 ||
          typeof body.mode !== 'string' || !studioModes.has(body.mode) ||
          typeof body.prompt !== 'string' || body.prompt.length > 2000) {
        send(response, 400, { error: 'A project title, supported mode, and prompt are required and must be within their size limits.' });
        return;
      }
      const workspace = {
        id: randomUUID(),
        title: body.title.trim(),
        mode: body.mode,
        prompt: body.prompt,
        updatedAt: new Date().toISOString(),
      };
      send(response, 201, { workspace: await store.createWorkspace(workspace) });
      return;
    }

    if (workspaceRoute && request.method === 'GET') {
      const workspace = await store.getWorkspace(workspaceRoute[1]);
      send(response, workspace ? 200 : 404, workspace ? { workspace } : { error: 'Workspace not found.' });
      return;
    }

    if (workspaceAssetsRoute && request.method === 'GET') {
      if (!isValidWorkspaceId(workspaceAssetsRoute[1])) {
        send(response, 400, { error: 'A valid workspace ID is required.' });
        return;
      }
      const workspace = await store.getWorkspace(workspaceAssetsRoute[1]);
      if (!workspace) {
        send(response, 404, { error: 'Workspace not found.' });
        return;
      }
      const assets = await store.listAssets(workspace.id);
      send(response, 200, { assets: assets.map((asset) => ({
        ...asset,
        url: `/api/studio/assets/${asset.id}`,
      })) });
      return;
    }

    if (workspaceFilesRoute && request.method === 'GET') {
      if (!isValidWorkspaceId(workspaceFilesRoute[1])) {
        send(response, 400, { error: 'A valid workspace ID is required.' });
        return;
      }
      const workspace = await store.getWorkspace(workspaceFilesRoute[1]);
      if (!workspace) {
        send(response, 404, { error: 'Workspace not found.' });
        return;
      }
      send(response, 200, { files: await store.listFiles(workspace.id) });
      return;
    }

    if (workspaceFilesRoute && request.method === 'POST') {
      if (!isValidWorkspaceId(workspaceFilesRoute[1])) {
        send(response, 400, { error: 'A valid workspace ID is required.' });
        return;
      }
      const body = await readJson(request);
      if (!isValidStudioFile(body)) {
        send(response, 400, { error: 'File name, category, language, and content are invalid or exceed their size limits.' });
        return;
      }
      const workspace = await store.getWorkspace(workspaceFilesRoute[1]);
      if (!workspace) {
        send(response, 404, { error: 'Workspace not found.' });
        return;
      }
      const file = await store.saveFile(workspace.id, studioFile(randomUUID(), body));
      send(response, 201, { file });
      return;
    }

    if (workspaceFileRoute && request.method === 'PUT') {
      const [, workspaceId, fileId] = workspaceFileRoute;
      if (!isValidWorkspaceId(workspaceId) || fileId.length > 80) {
        send(response, 400, { error: 'A valid workspace ID and file ID are required.' });
        return;
      }
      const body = await readJson(request);
      if (!isValidStudioFile(body)) {
        send(response, 400, { error: 'File name, category, language, and content are invalid or exceed their size limits.' });
        return;
      }
      const workspace = await store.getWorkspace(workspaceId);
      if (!workspace) {
        send(response, 404, { error: 'Workspace not found.' });
        return;
      }
      const file = await store.saveFile(workspace.id, studioFile(fileId, body));
      send(response, 200, { file });
      return;
    }

    if (workspaceRoute && request.method === 'PUT') {
      const body = await readJson(request);
      if (typeof body.title !== 'string' || body.title.trim().length === 0 || body.title.length > 120 ||
          typeof body.mode !== 'string' || !studioModes.has(body.mode) ||
          typeof body.prompt !== 'string' || body.prompt.length > 2000) {
        send(response, 400, { error: 'A project title, mode, and prompt are required and must be within their size limits.' });
        return;
      }
      const workspace = await store.updateWorkspace(workspaceRoute[1], {
        title: body.title.trim(),
        mode: body.mode,
        prompt: body.prompt,
      });
      send(response, workspace ? 200 : 404, workspace ? { workspace } : { error: 'Workspace not found.' });
      return;
    }

    if (request.method === 'POST' && url.pathname === '/api/studio/submissions') {
      const body = await readJson(request);
      if (typeof body.workspaceId !== 'string' || !isValidWorkspaceId(body.workspaceId)) {
        send(response, 400, { error: 'A valid workspaceId is required.' });
        return;
      }
      const result = await store.createSubmission(body.workspaceId);
      const submission = result.submission;
      if (result.error === 'workspace') {
        send(response, 404, { error: 'Workspace not found.' });
      } else if (result.error === 'prompt') {
        send(response, 400, { error: 'Add a project brief before saving a submission.' });
      } else {
        send(response, 201, { submission });
      }
      return;
    }

    if (request.method === 'POST' && url.pathname === '/api/studio/assets/generate') {
      if (limitAiRequests(request, response)) return;
      const body = await readJson(request);
      if (typeof body.workspaceId !== 'string' || !isValidWorkspaceId(body.workspaceId) ||
          typeof body.prompt !== 'string' || !body.prompt.trim() || body.prompt.length > 2000) {
        send(response, 400, { error: 'A valid workspaceId and project prompt of 1–2000 characters are required.' });
        return;
      }
      if (!await store.getWorkspace(body.workspaceId)) {
        send(response, 404, { error: 'Workspace not found.' });
        return;
      }
      const generated = await generateGeminiImage(body.prompt.trim());
      const result = await store.saveAsset({
        id: randomUUID(),
        workspaceId: body.workspaceId,
        prompt: body.prompt.trim(),
        mimeType: generated.mimeType,
        bytes: generated.bytes,
      });
      if (result.error === 'workspace') {
        send(response, 404, { error: 'Workspace not found.' });
        return;
      }
      send(response, 201, {
        asset: {
          ...result.asset,
          url: `/api/studio/assets/${result.asset.id}`,
        },
      });
      return;
    }

    if (request.method === 'GET' && url.pathname.match(/^\/api\/studio\/assets\/[0-9a-f-]+$/i)) {
      const assetId = url.pathname.split('/').pop();
      if (!isValidWorkspaceId(assetId)) {
        send(response, 400, { error: 'A valid asset ID is required.' });
        return;
      }
      const asset = await store.getAsset(assetId);
      if (!asset) {
        send(response, 404, { error: 'Asset not found.' });
        return;
      }
      const extension = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' }[asset.mimeType];
      if (!extension) {
        send(response, 500, { error: 'Stored asset has an unsupported media type.' });
        return;
      }
      response.writeHead(200, {
        'Content-Type': asset.mimeType,
        'Content-Length': asset.bytes.length,
        'Content-Disposition': `inline; filename="studio-${asset.id}.${extension}"`,
        'Cache-Control': 'private, max-age=3600',
        'X-Content-Type-Options': 'nosniff',
      });
      response.end(asset.bytes);
      return;
    }

    send(response, 404, { error: 'API route not found.' });
  } catch (error) {
    const status = Number.isInteger(error.status) ? error.status : 500;
    if (status === 500) console.error('Studio API request failed:', error);
    send(response, status, { error: status === 500 ? 'The Studio API could not complete the request.' : error.message });
  }
});

server.on('error', (error) => {
  console.error('Studio API server failed:', error);
  process.exitCode = 1;
});

async function start() {
  try {
    await store.initialize();
    server.listen(port, () => {
      console.log(`Studio API listening on http://localhost:${port}`);
      console.log(`Studio persistence: ${store.persistence}`);
    });
  } catch (error) {
    console.error('Studio API could not initialize storage:', error);
    process.exitCode = 1;
    await store.close();
  }
}

start();
