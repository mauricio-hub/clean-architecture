import Database from 'better-sqlite3';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { ConflictError } from '../../../../src/shared/domain/errors/domain.error.ts';
import { User } from '../../../../src/users/domain/entities/user.entity.ts';
import { SqliteUserRepository } from '../../../../src/users/infrastructure/repositories/sqlite.user-repository.ts';

const user = User.create({ name: 'Ana', email: 'Ana@example.com', role: 'sales' }, { generate: () => '1' });

test('returns undefined for an unknown email', ({ onTestFinished }) => {
  const db = new Database(':memory:');
  onTestFinished(() => { db.close(); });
  return expect(new SqliteUserRepository(db).findByEmail(user.email)).resolves.toBeUndefined();
});

test('rejects duplicate emails without replacing the original user', async ({ onTestFinished }) => {
  const db = new Database(':memory:');
  onTestFinished(() => { db.close(); });
  const repository = new SqliteUserRepository(db);
  await repository.save(user);
  const duplicate = User.create({ name: 'Pedro', email: user.email }, { generate: () => '2' });
  await expect(repository.save(duplicate)).rejects.toThrow(ConflictError);
  expect(await repository.findByEmail(user.email)).toStrictEqual(user);
});

test('restores the same entity after reopening the database', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'users-'));
  const path = join(dir, 'users.sqlite');
  let db = new Database(path);
  try {
    await new SqliteUserRepository(db).save(user);
    db.close();
    db = new Database(path);
    expect(await new SqliteUserRepository(db).findByEmail(user.email)).toStrictEqual(user);
  } finally {
    if (db.open) db.close();
    rmSync(dir, { recursive: true });
  }
});
