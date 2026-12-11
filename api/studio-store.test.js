import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, test } from 'node:test';
import { createStudioStore } from './studio-store.js';

const originalStorageDriver = process.env.STORAGE_DRIVER;
const originalDataDirectory = process.env.DATA_DIR;
const originalNodeEnv = process.env.NODE_ENV;

afterEach(() => {
  if (originalStorageDriver === undefined) delete process.env.STORAGE_DRIVER;
  else process.env.STORAGE_DRIVER = originalStorageDriver;
  if (originalDataDirectory === undefined) delete process.env.DATA_DIR;
  else process.env.DATA_DIR = originalDataDirectory;
  if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = originalNodeEnv;
});

test('JSON store persists workspace and generated image bytes across store instances', async (context) => {
  const dataDirectory = await mkdtemp(path.join(os.tmpdir(), 'chuhahcybers-studio-store-'));
  context.after(() => rm(dataDirectory, { recursive: true, force: true }));
  process.env.STORAGE_DRIVER = 'json';
  process.env.DATA_DIR = dataDirectory;
  process.env.NODE_ENV = 'test';

  const store = createStudioStore({ rootDirectory: process.cwd() });
  await store.initialize();
  const workspace = {
    id: 'c74c2e90-7741-4dca-b975-641ca672f3f5',
    title: 'Test workspace',
    mode: '2D/3D CAD & UI Graphics',
    prompt: 'Generate a board illustration',
    updatedAt: new Date().toISOString(),
  };
  await store.createWorkspace(workspace);
  const file = await store.saveFile(workspace.id, {
    id: 'software-main-js',
    name: 'main.js',
    category: 'software',
    language: 'javascript',
    content: 'console.log("persisted");',
  });
  assert.equal(file.name, 'main.js');
  const bytes = Buffer.from('persisted image bytes');
  const saved = await store.saveAsset({
    id: '275beccc-31ae-43f3-a08d-9f75e13ef349',
    workspaceId: workspace.id,
    prompt: workspace.prompt,
    mimeType: 'image/png',
    bytes,
  });
  assert.equal(saved.asset.id, '275beccc-31ae-43f3-a08d-9f75e13ef349');

  const reopened = createStudioStore({ rootDirectory: process.cwd() });
  await reopened.initialize();
  assert.equal((await reopened.getWorkspace(workspace.id)).title, workspace.title);
  assert.equal((await reopened.listAssets(workspace.id)).length, 1);
  assert.deepEqual(await reopened.listFiles(workspace.id), [{
    id: 'software-main-js',
    name: 'main.js',
    category: 'software',
    language: 'javascript',
    content: 'console.log("persisted");',
    updatedAt: file.updatedAt,
  }]);
  assert.deepEqual((await reopened.getAsset(saved.asset.id)).bytes, bytes);
});
