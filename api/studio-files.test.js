import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const rootDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function reservePort() {
  const listener = net.createServer();
  await new Promise((resolve, reject) => {
    listener.once('error', reject);
    listener.listen(0, '127.0.0.1', resolve);
  });
  const { port } = listener.address();
  await new Promise((resolve, reject) => listener.close((error) => error ? reject(error) : resolve()));
  return port;
}

test('Studio file routes create, update, list and reject invalid files', async (context) => {
  const dataDirectory = await mkdtemp(path.join(os.tmpdir(), 'chuhahcybers-studio-files-'));
  const port = await reservePort();
  const child = spawn(process.execPath, ['api/server.js'], {
    cwd: rootDirectory,
    env: {
      ...process.env,
      PORT: String(port),
      STORAGE_DRIVER: 'json',
      DATA_DIR: dataDirectory,
      NODE_ENV: 'test',
    },
    stdio: 'ignore',
  });
  context.after(async () => {
    if (child.exitCode === null) {
      child.kill();
      await Promise.race([
        once(child, 'exit'),
        new Promise((resolve) => setTimeout(resolve, 3000)),
      ]);
    }
    await rm(dataDirectory, { recursive: true, force: true });
  });

  const baseUrl = `http://127.0.0.1:${port}/api`;
  let health;
  for (let attempt = 0; attempt < 40 && !health; attempt += 1) {
    try {
      health = await fetch(`${baseUrl}/health`);
    } catch {
      if (child.exitCode !== null) assert.fail(`Studio API exited with code ${child.exitCode}.`);
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  assert.equal(health?.status, 200, 'Studio API should start for the route test.');

  const workspaceResponse = await fetch(`${baseUrl}/studio/workspaces`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'File API test', mode: '2D/3D CAD & UI Graphics', prompt: '' }),
  });
  assert.equal(workspaceResponse.status, 201);
  const { workspace } = await workspaceResponse.json();
  const filesUrl = `${baseUrl}/studio/workspaces/${workspace.id}/files`;
  const newFile = {
    name: 'main.js',
    category: 'software',
    language: 'javascript',
    content: 'console.log("first");',
  };
  const createResponse = await fetch(filesUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newFile),
  });
  assert.equal(createResponse.status, 201);
  const { file } = await createResponse.json();

  const updateResponse = await fetch(`${filesUrl}/${file.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...newFile, content: 'console.log("updated");' }),
  });
  assert.equal(updateResponse.status, 200);
  assert.equal((await updateResponse.json()).file.content, 'console.log("updated");');

  const listResponse = await fetch(filesUrl);
  assert.equal(listResponse.status, 200);
  assert.equal((await listResponse.json()).files.length, 1);

  const invalidResponse = await fetch(filesUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...newFile, name: '../unsafe.js' }),
  });
  assert.equal(invalidResponse.status, 400);
});
