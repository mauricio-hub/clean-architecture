import { describe, expect, test, vi } from 'vitest';
import { ConflictError, ValidationError } from '../../../../src/shared/domain/errors/domain.error.ts';
import { RegisterUserUseCase } from '../../../../src/users/application/use-cases/register-user.use-case.ts';
import { User } from '../../../../src/users/domain/entities/user.entity.ts';
import type { UserRepository } from '../../../../src/users/domain/repositories/user.repository.ts';

function setup() {
  const repository = {
    findByEmail: vi.fn<UserRepository['findByEmail']>().mockResolvedValue(undefined),
    save: vi.fn<UserRepository['save']>().mockResolvedValue(undefined),
  };
  return { repository, register: new RegisterUserUseCase(repository) };
}

describe('RegisterUserUseCase', () => {
  test('checks the normalized email and saves the returned user', async () => {
    const { repository, register } = setup();

    const user = await register.execute('  Ana  ', '  ANA@example.com  ');

    expect(user).toBeInstanceOf(User);
    expect(user.name).toBe('Ana');
    expect(user.email).toBe('ana@example.com');
    expect(repository.findByEmail).toHaveBeenCalledExactlyOnceWith(user.email);
    expect(repository.save).toHaveBeenCalledExactlyOnceWith(user);
  });

  test('rejects a duplicate email without attempting to save', async () => {
    const { repository, register } = setup();
    const existing = User.create('Ana', 'ana@example.com');
    repository.findByEmail.mockResolvedValue(existing);

    await expect(register.execute('Pedro', ' ANA@example.com ')).rejects.toThrow(ConflictError);
    expect(repository.findByEmail).toHaveBeenCalledExactlyOnceWith(existing.email);
    expect(repository.save).not.toHaveBeenCalled();
  });

  test.each([
    ['blank name', '   ', 'ana@example.com'],
    ['invalid email', 'Ana', 'ana.example.com'],
  ])('rejects a %s before accessing the repository', async (_, name, email) => {
    const { repository, register } = setup();

    await expect(register.execute(name, email)).rejects.toThrow(ValidationError);
    expect(repository.findByEmail).not.toHaveBeenCalled();
    expect(repository.save).not.toHaveBeenCalled();
  });
});
