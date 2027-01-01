import Database from 'better-sqlite3';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { Payment } from '../../../../src/payments/domain/entities/payment.entity.ts';
import { SqlitePaymentRepository } from '../../../../src/payments/infrastructure/repositories/sqlite.payment-repository.ts';
import { ConflictError } from '../../../../src/shared/domain/errors/domain.error.ts';

const payment = Payment.create(
  { reference: 'PAY-001', amount: 150000, customerId: 'customer-001' },
  { generate: () => 'payment-001' }
);

test('stores and finds payments by ID and reference in insertion order', async ({ onTestFinished }) => {
  const db = new Database(':memory:');
  onTestFinished(() => { db.close(); });
  const repository = new SqlitePaymentRepository(db);
  const second = Payment.create(
    { reference: 'PAY-002', amount: 250000, customerId: 'customer-002' },
    { generate: () => 'payment-002' }
  );

  await repository.save(payment);
  await repository.save(second);

  expect(await repository.findById(payment.id)).toStrictEqual(payment);
  expect(await repository.findByReference(payment.reference)).toStrictEqual(payment);
  expect(await repository.findAll()).toStrictEqual([payment, second]);
});

test('returns undefined for unknown IDs and references', async ({ onTestFinished }) => {
  const db = new Database(':memory:');
  onTestFinished(() => { db.close(); });
  const repository = new SqlitePaymentRepository(db);

  await expect(repository.findById('missing')).resolves.toBeUndefined();
  await expect(repository.findByReference('missing')).resolves.toBeUndefined();
});

test('rejects duplicate references and IDs without replacing the stored payment', async ({ onTestFinished }) => {
  const db = new Database(':memory:');
  onTestFinished(() => { db.close(); });
  const repository = new SqlitePaymentRepository(db);
  await repository.save(payment);

  const duplicateReference = Payment.create(
    { reference: payment.reference, amount: 200, customerId: 'customer-002' },
    { generate: () => 'payment-002' }
  );
  const duplicateId = Payment.create(
    { reference: 'PAY-003', amount: 300, customerId: 'customer-003' },
    { generate: () => payment.id }
  );

  await expect(repository.save(duplicateReference)).rejects.toThrow(ConflictError);
  await expect(repository.save(duplicateId)).rejects.toThrow(ConflictError);
  expect(await repository.findAll()).toStrictEqual([payment]);
});

test('restores status and exact dates after reopening the database', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'payments-'));
  const path = join(dir, 'payments.sqlite');
  let db = new Database(path);
  try {
    const createdAt = new Date('2024-03-04T05:06:07.123Z');
    const updatedAt = new Date('2024-03-05T06:07:08.456Z');
    const storedPayment = Payment.restore({
      id: 'payment-restored',
      reference: 'PAY-RESTORED',
      amount: 4200,
      status: 'completed',
      createdAt,
      updatedAt,
      customerId: 'customer-restored',
    });
    await new SqlitePaymentRepository(db).save(storedPayment);
    db.close();
    db = new Database(path);

    expect(await new SqlitePaymentRepository(db).findById(storedPayment.id)).toStrictEqual(storedPayment);
  } finally {
    if (db.open) db.close();
    rmSync(dir, { recursive: true });
  }
});
