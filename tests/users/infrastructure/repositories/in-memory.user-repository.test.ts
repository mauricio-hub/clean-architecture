import { describe, expect, test } from 'vitest';
import { ConflictError } from '../../../../src/shared/domain/errors/domain.error.ts';
import { User } from '../../../../src/users/domain/entities/user.entity.ts';
import { InMemoryUserRepository } from '../../../../src/users/infrastructure/repositories/in-memory.user-repository.ts';

const idGenerator = { generate: () => 'f3823ee2-a2f6-44c0-a3cb-9fa3f52ae25c' };

describe('InMemoryUserRepository', () => {
  
  test('returns undefined for an unknown email', async () => {
    const repository = new InMemoryUserRepository();

    expect(await repository.findByEmail('unknown@example.com')).toBeUndefined();
  });

  test('finds a saved user by email', async () => {
    const repository = new InMemoryUserRepository();
    const user = User.create({ name: 'Ana', email: 'ana@example.com' }, idGenerator);

    await repository.save(user);

    expect(await repository.findByEmail(user.email)).toEqual(user);
  });

  test('rejects a duplicate email and keeps the original user', async () => {
    const repository = new InMemoryUserRepository();
    const original = User.create({ name: 'Ana', email: 'ana@example.com' }, idGenerator);
    const duplicate = User.create({ name: 'Pedro', email: original.email }, idGenerator);
    await repository.save(original);

    await expect(repository.save(duplicate)).rejects.toThrow(ConflictError);
    expect(await repository.findByEmail(original.email)).toEqual(original);
  });
});
