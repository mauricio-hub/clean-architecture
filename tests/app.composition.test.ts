import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import Database from 'better-sqlite3';
import { expect, test, vi } from 'vitest';
import { createApplication, createApp } from '../src/app.composition.ts';

test('creates the default database inside data on first startup', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'app-storage-'));
  try {
    const module = new URL('../src/app.composition.ts', import.meta.url);
    execFileSync(process.execPath, ['--input-type=module', '-e',
      `import { createApplication } from '${module.href}'; createApplication().close();`
    ], { cwd });
    const db = new Database(join(cwd, 'data', 'users.sqlite'), { readonly: true });
    try {
      expect(db.prepare('SELECT * FROM users').all()).toEqual([]);
      expect(db.prepare('SELECT * FROM products').all()).toEqual([]);
      expect(db.prepare('SELECT * FROM payments').all()).toEqual([]);
    } finally {
      db.close();
    }
  } finally {
    rmSync(cwd, { recursive: true });
  }
});

test('closes the application database only once', () => {
  const close = vi.spyOn(Database.prototype, 'close');
  try {
    const application = createApplication(':memory:');
    expect(application.app.listen).toBeTypeOf('function');
    application.close();
    application.close();
    expect(close).toHaveBeenCalledTimes(1);
  } finally {
    close.mockRestore();
  }
});

test('initializes user storage on the supplied SQLite connection', () => {
  const db = new Database(':memory:');
  try {
    createApp(db);
    expect(db.prepare('SELECT * FROM users').all()).toEqual([]);
  } finally {
    db.close();
  }
});
