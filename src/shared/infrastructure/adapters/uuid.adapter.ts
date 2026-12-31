import { randomUUID } from 'node:crypto';
import type { IdGenerator } from '../../domain/ports/id-generator.ts';

export class UuidAdapter implements IdGenerator {
  generate(): string {
    return randomUUID();
  }
}
