import { describe, expect, test } from 'vitest';
import { User } from '../../../../src/users/domain/entities/user.entity.ts';
import { ValidationError } from '../../../../src/shared/domain/errors/domain.error.ts';


const idGenerator = { generate: () => 'f3823ee2-a2f6-44c0-a3cb-9fa3f52ae25c' };

describe('User Entity', () => {
  test('keeps the generated ID immutable', () => {
    const input = { name: 'Ana', email: 'ana@example.com' };
    const user = User.create(input, idGenerator);

    expect(user.id).toBe(idGenerator.generate());
    expect(Reflect.set(user, 'id', 'other')).toBe(false);
  });

  test('crea un usuario y normaliza su nombre y email', () => {
    const user = User.create({ name: '     Ana López     ', email: '    ANA@example.coM   ' }, idGenerator);

    expect(user).toBeInstanceOf(User);
    expect(user.name).toBe('Ana López');
    expect(user.email).toBe('ana@example.com');
  });

  test.each(['', '   ', '\t\n'])('rechaza el nombre vacío %j', (name) => {
    expect(() => User.create({ name, email: 'ana@example.com' }, idGenerator)).toThrow(ValidationError);
  });

  test.each(['', '   ', 'ana.example.com'])(
    'rechaza el email sin @ %j',
    (email) => {
      expect(() => User.create({ name: 'Ana', email }, idGenerator)).toThrow(ValidationError);
    }
  );

  test('acepta un email con @ según la regla actual de dominio', () => {
    const user = User.create({ name: 'Ana', email: 'A@B' }, idGenerator);
    expect(user.email).toBe('a@b');
  });

  test('impide modificar sus datos en ejecución', () => {
    const user = User.create({ name: 'Ana', email: 'ana@example.com' }, idGenerator);

    expect(Reflect.set(user, 'name', 'Pedro')).toBe(false);
    expect(Reflect.set(user, 'email', 'otro@example.com')).toBe(false);
    expect(user.name).toBe('Ana');
    expect(user.email).toBe('ana@example.com');
  });
});
