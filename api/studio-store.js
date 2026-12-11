import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Pool } from 'pg';

const emptyStore = () => ({ workspaces: {}, submissions: [], assets: {}, files: {} });

const extensionForMimeType = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
};

function workspaceFromRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    mode: row.mode,
    prompt: row.prompt,
    updatedAt: row.updated_at.toISOString(),
  };
}

function submissionFromRow(row) {
  return {
    id: row.id,
    workspaceId: row.workspace_id,
    title: row.title,
    mode: row.mode,
    prompt: row.prompt,
    status: row.status,
    createdAt: row.created_at.toISOString(),
  };
}

class JsonStudioStore {
  constructor(dataDirectory) {
    this.dataDirectory = dataDirectory;
    this.dataFile = path.join(dataDirectory, 'studio.json');
    this.assetDirectory = path.join(dataDirectory, 'assets');
    this.mutationQueue = Promise.resolve();
    this.persistence = 'local-json';
  }

  async initialize() {
    await mkdir(this.dataDirectory, { recursive: true });
    await mkdir(this.assetDirectory, { recursive: true });
  }

  async read() {
    try {
      return JSON.parse(await readFile(this.dataFile, 'utf8'));
    } catch (error) {
      if (error.code === 'ENOENT') return emptyStore();
      throw error;
    }
  }

  async write(store) {
    const temporaryFile = `${this.dataFile}.${randomUUID()}.tmp`;
    await writeFile(temporaryFile, JSON.stringify(store, null, 2), { encoding: 'utf8', mode: 0o600 });
    await rename(temporaryFile, this.dataFile);
  }

  update(update) {
    const operation = this.mutationQueue.then(async () => {
      const store = await this.read();
      const result = update(store);
      await this.write(store);
      return result;
    });
    this.mutationQueue = operation.catch(() => {});
    return operation;
  }

  async createWorkspace(workspace) {
    return this.update((store) => {
      store.workspaces[workspace.id] = workspace;
      return workspace;
    });
  }

  async getWorkspace(id) {
    const store = await this.read();
    return store.workspaces[id] || null;
  }

  async updateWorkspace(id, changes) {
    return this.update((store) => {
      const workspace = store.workspaces[id];
      if (!workspace) return null;
      const updated = { ...workspace, ...changes, updatedAt: new Date().toISOString() };
      store.workspaces[id] = updated;
      return updated;
    });
  }

  async createSubmission(id) {
    return this.update((store) => {
      const workspace = store.workspaces[id];
      if (!workspace) return { error: 'workspace' };
      if (!workspace.prompt.trim()) return { error: 'prompt' };
      const submission = {
        id: randomUUID(),
        workspaceId: workspace.id,
        title: workspace.title,
        mode: workspace.mode,
        prompt: workspace.prompt,
        status: 'received',
        createdAt: new Date().toISOString(),
      };
      store.submissions.push(submission);
      return { submission };
    });
  }

  async saveAsset(asset) {
    const workspace = await this.getWorkspace(asset.workspaceId);
    if (!workspace) return { error: 'workspace' };
    const fileName = `${asset.id}.${extensionForMimeType[asset.mimeType]}`;
    const filePath = path.join(this.assetDirectory, fileName);
    const temporaryFile = `${filePath}.tmp`;
    await writeFile(temporaryFile, asset.bytes, { mode: 0o600 });
    await rename(temporaryFile, filePath);
    const metadata = {
      id: asset.id,
      workspaceId: asset.workspaceId,
      prompt: asset.prompt,
      mimeType: asset.mimeType,
      fileName,
      createdAt: new Date().toISOString(),
    };
    try {
      await this.update((store) => {
        store.assets = store.assets || {};
        store.assets[asset.id] = metadata;
      });
    } catch (error) {
      await unlink(filePath).catch((cleanupError) => {
        if (cleanupError.code !== 'ENOENT') console.error('Could not remove incomplete Studio asset:', cleanupError);
      });
      throw error;
    }
    return { asset: metadata };
  }

  async getAsset(id) {
    const store = await this.read();
    const metadata = store.assets?.[id];
    if (!metadata) return null;
    return { ...metadata, bytes: await readFile(path.join(this.assetDirectory, metadata.fileName)) };
  }

  async listAssets(workspaceId) {
    const store = await this.read();
    return Object.values(store.assets || {})
      .filter((asset) => asset.workspaceId === workspaceId)
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
      .map(({ id, workspaceId: projectId, prompt, mimeType, createdAt }) => ({
        id,
        workspaceId: projectId,
        prompt,
        mimeType,
        createdAt,
      }));
  }

  async listFiles(workspaceId) {
    const store = await this.read();
    return Object.values(store.files?.[workspaceId] || {})
      .sort((left, right) => left.name.localeCompare(right.name));
  }

  async saveFile(workspaceId, file) {
    if (!await this.getWorkspace(workspaceId)) return null;
    return this.update((store) => {
      store.files = store.files || {};
      store.files[workspaceId] = store.files[workspaceId] || {};
      const saved = { ...file, updatedAt: new Date().toISOString() };
      store.files[workspaceId][file.id] = saved;
      return saved;
    });
  }

  async check() {
    return { connected: true };
  }

  async close() {}
}

class PostgresStudioStore {
  constructor(connectionString, sslEnabled) {
    this.persistence = 'postgres';
    this.pool = new Pool({
      connectionString,
      ssl: sslEnabled ? { rejectUnauthorized: true } : false,
      max: 5,
      connectionTimeoutMillis: 5000,
      idleTimeoutMillis: 30000,
    });
    this.pool.on('error', (error) => {
      console.error('Unexpected PostgreSQL pool error:', error);
    });
  }

  async initialize() {
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS studio_workspaces (
        id UUID PRIMARY KEY,
        title VARCHAR(120) NOT NULL,
        mode VARCHAR(80) NOT NULL,
        prompt VARCHAR(2000) NOT NULL DEFAULT '',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS studio_submissions (
        id UUID PRIMARY KEY,
        workspace_id UUID NOT NULL REFERENCES studio_workspaces(id) ON DELETE CASCADE,
        title VARCHAR(120) NOT NULL,
        mode VARCHAR(80) NOT NULL,
        prompt VARCHAR(2000) NOT NULL,
        status VARCHAR(32) NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    await this.pool.query(`
      CREATE INDEX IF NOT EXISTS studio_submissions_created_at_idx
      ON studio_submissions(created_at DESC)
    `);
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS studio_assets (
        id UUID PRIMARY KEY,
        workspace_id UUID NOT NULL REFERENCES studio_workspaces(id) ON DELETE CASCADE,
        prompt VARCHAR(2000) NOT NULL,
        mime_type VARCHAR(40) NOT NULL,
        content BYTEA NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    await this.pool.query(`
      CREATE INDEX IF NOT EXISTS studio_assets_workspace_created_at_idx
      ON studio_assets(workspace_id, created_at DESC)
    `);
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS studio_files (
        workspace_id UUID NOT NULL REFERENCES studio_workspaces(id) ON DELETE CASCADE,
        file_id VARCHAR(80) NOT NULL,
        name VARCHAR(120) NOT NULL,
        category VARCHAR(20) NOT NULL,
        language VARCHAR(20) NOT NULL,
        content TEXT NOT NULL DEFAULT '',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        PRIMARY KEY (workspace_id, file_id)
      )
    `);
  }

  async createWorkspace(workspace) {
    const { rows } = await this.pool.query(
      `INSERT INTO studio_workspaces (id, title, mode, prompt, updated_at)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, title, mode, prompt, updated_at`,
      [workspace.id, workspace.title, workspace.mode, workspace.prompt, workspace.updatedAt],
    );
    return workspaceFromRow(rows[0]);
  }

  async getWorkspace(id) {
    const { rows } = await this.pool.query(
      'SELECT id, title, mode, prompt, updated_at FROM studio_workspaces WHERE id = $1',
      [id],
    );
    return workspaceFromRow(rows[0]);
  }

  async updateWorkspace(id, changes) {
    const { rows } = await this.pool.query(
      `UPDATE studio_workspaces
       SET title = $2, mode = $3, prompt = $4, updated_at = NOW()
       WHERE id = $1
       RETURNING id, title, mode, prompt, updated_at`,
      [id, changes.title, changes.mode, changes.prompt],
    );
    return workspaceFromRow(rows[0]);
  }

  async createSubmission(id) {
    const workspace = await this.getWorkspace(id);
    if (!workspace) return { error: 'workspace' };
    if (!workspace.prompt.trim()) return { error: 'prompt' };
    const { rows } = await this.pool.query(
      `INSERT INTO studio_submissions (id, workspace_id, title, mode, prompt, status)
       VALUES ($1, $2, $3, $4, $5, 'received')
       RETURNING id, workspace_id, title, mode, prompt, status, created_at`,
      [randomUUID(), workspace.id, workspace.title, workspace.mode, workspace.prompt],
    );
    return { submission: submissionFromRow(rows[0]) };
  }

  async saveAsset(asset) {
    const workspace = await this.getWorkspace(asset.workspaceId);
    if (!workspace) return { error: 'workspace' };
    const { rows } = await this.pool.query(
      `INSERT INTO studio_assets (id, workspace_id, prompt, mime_type, content)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, workspace_id, prompt, mime_type, created_at`,
      [asset.id, asset.workspaceId, asset.prompt, asset.mimeType, asset.bytes],
    );
    const row = rows[0];
    return {
      asset: {
        id: row.id,
        workspaceId: row.workspace_id,
        prompt: row.prompt,
        mimeType: row.mime_type,
        createdAt: row.created_at.toISOString(),
      },
    };
  }

  async getAsset(id) {
    const { rows } = await this.pool.query(
      'SELECT id, workspace_id, prompt, mime_type, content, created_at FROM studio_assets WHERE id = $1',
      [id],
    );
    const row = rows[0];
    if (!row) return null;
    return {
      id: row.id,
      workspaceId: row.workspace_id,
      prompt: row.prompt,
      mimeType: row.mime_type,
      bytes: row.content,
      createdAt: row.created_at.toISOString(),
    };
  }

  async listAssets(workspaceId) {
    const { rows } = await this.pool.query(
      `SELECT id, workspace_id, prompt, mime_type, created_at
       FROM studio_assets
       WHERE workspace_id = $1
       ORDER BY created_at DESC`,
      [workspaceId],
    );
    return rows.map((row) => ({
      id: row.id,
      workspaceId: row.workspace_id,
      prompt: row.prompt,
      mimeType: row.mime_type,
      createdAt: row.created_at.toISOString(),
    }));
  }

  async listFiles(workspaceId) {
    const { rows } = await this.pool.query(
      `SELECT file_id, name, category, language, content, updated_at
       FROM studio_files
       WHERE workspace_id = $1
       ORDER BY name`,
      [workspaceId],
    );
    return rows.map((row) => ({
      id: row.file_id,
      name: row.name,
      category: row.category,
      language: row.language,
      content: row.content,
      updatedAt: row.updated_at.toISOString(),
    }));
  }

  async saveFile(workspaceId, file) {
    const { rows } = await this.pool.query(
      `INSERT INTO studio_files (workspace_id, file_id, name, category, language, content)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (workspace_id, file_id) DO UPDATE
       SET name = EXCLUDED.name,
           category = EXCLUDED.category,
           language = EXCLUDED.language,
           content = EXCLUDED.content,
           updated_at = NOW()
       RETURNING file_id, name, category, language, content, updated_at`,
      [workspaceId, file.id, file.name, file.category, file.language, file.content],
    );
    const row = rows[0];
    return {
      id: row.file_id,
      name: row.name,
      category: row.category,
      language: row.language,
      content: row.content,
      updatedAt: row.updated_at.toISOString(),
    };
  }

  async check() {
    await this.pool.query('SELECT 1');
    return { connected: true };
  }

  async close() {
    await this.pool.end();
  }
}

export function createStudioStore({ rootDirectory }) {
  const driver = process.env.STORAGE_DRIVER || (process.env.DATABASE_URL ? 'postgres' : 'json');
  if (driver === 'postgres') {
    if (!process.env.DATABASE_URL) {
      throw new Error('STORAGE_DRIVER=postgres requires DATABASE_URL.');
    }
    return new PostgresStudioStore(process.env.DATABASE_URL, process.env.DB_SSL !== 'false');
  }
  if (driver !== 'json') {
    throw new Error(`Unsupported STORAGE_DRIVER "${driver}". Use "json" or "postgres".`);
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Production requires STORAGE_DRIVER=postgres and a configured DATABASE_URL.');
  }
  const dataDirectory = path.resolve(process.env.DATA_DIR || path.join(rootDirectory, '..', 'data'));
  return new JsonStudioStore(dataDirectory);
}
