import { expect, test } from 'vitest';
import { UuidAdapter } from '../../../../src/shared/infrastructure/adapters/uuid.adapter.ts';

test('generates distinct UUID v4 identifiers', () => {
  const generator = new UuidAdapter();
  const id = generator.generate();

  expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  expect(generator.generate()).not.toBe(id);
});
