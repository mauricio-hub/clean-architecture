import type Database from 'better-sqlite3';
import { ConflictError } from '../../../shared/domain/errors/domain.error.ts';
import { User } from '../../domain/entities/user.entity.ts';
import type { UserRepository } from '../../domain/repositories/user.repository.ts';

export class SqliteUserRepository implements UserRepository {
  private readonly find;
  private readonly insert;

  constructor(db: Database.Database) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        role TEXT NOT NULL
      )
    `);
    this.find = db.prepare<[string], Parameters<typeof User.restore>[0]>(
      'SELECT id, name, email, role FROM users WHERE email = ?'
    );
    this.insert = db.prepare<[string, string, string, string]>(`
      INSERT INTO users (id, name, email, role) VALUES (?, ?, ?, ?)
      ON CONFLICT(email) DO NOTHING
    `);
  }

  async findByEmail(email: string): Promise<User | undefined> {
    const row = this.find.get(email);
    return row && User.restore(row);
  }

  async save(user: User): Promise<void> {
    const result = this.insert.run(user.id, user.name, user.email, user.role);
    if (result.changes === 0) {
      throw new ConflictError('El email ya está registrado');
    }
  }
}
