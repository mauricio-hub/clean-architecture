import { describe, expect, test, vi } from 'vitest';
import { ConflictError, ValidationError } from '../../../../src/shared/domain/errors/domain.error.ts';
import { RegisterUserUseCase } from '../../../../src/users/application/use-cases/register-user.use-case.ts';
import { User } from '../../../../src/users/domain/entities/user.entity.ts';
import type { UserRepository } from '../../../../src/users/domain/repositories/user.repository.ts';

const idGenerator = { generate: () => 'f3823ee2-a2f6-44c0-a3cb-9fa3f52ae25c' };

function setup() {
  const repository = {
    findByEmail: vi.fn<UserRepository['findByEmail']>().mockResolvedValue(undefined),
    save: vi.fn<UserRepository['save']>().mockResolvedValue(undefined),
  };
  return { repository, register: new RegisterUserUseCase(repository, idGenerator) };
}

describe('RegisterUserUseCase', () => {
  test('checks the normalized email and saves the returned user', async () => {
    const { repository, register } = setup();

    const user = await register.execute({ name: '  Ana  ', email: '  ANA@example.com  ' });

    expect(user).toBeInstanceOf(User);
    expect(user.id).toBe(idGenerator.generate());
    expect(user.name).toBe('Ana');
    expect(user.email).toBe('ana@example.com');
    expect(repository.findByEmail).toHaveBeenCalledExactlyOnceWith(user.email);
    expect(repository.save).toHaveBeenCalledExactlyOnceWith(user);
  });

  test('rejects a duplicate email without attempting to save', async () => {
    const { repository, register } = setup();
    const existing = User.create({ name: 'Ana', email: 'ana@example.com' }, idGenerator);
    repository.findByEmail.mockResolvedValue(existing);

    await expect(register.execute({ name: 'Pedro', email: ' ANA@example.com ' })).rejects.toThrow(ConflictError);
    expect(repository.findByEmail).toHaveBeenCalledExactlyOnceWith(existing.email);
    expect(repository.save).not.toHaveBeenCalled();
  });

  test.each([
    ['blank name', '   ', 'ana@example.com'],
    ['invalid email', 'Ana', 'ana.example.com'],
  ])('rejects a %s before accessing the repository', async (_, name, email) => {
    const { repository, register } = setup();

    await expect(register.execute({ name, email })).rejects.toThrow(ValidationError);
    expect(repository.findByEmail).not.toHaveBeenCalled();
    expect(repository.save).not.toHaveBeenCalled();
  });
});
