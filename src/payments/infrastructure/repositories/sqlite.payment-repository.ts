import type Database from 'better-sqlite3';
import { ConflictError } from '../../../shared/domain/errors/domain.error.ts';
import { Payment } from '../../domain/entities/payment.entity.ts';
import type { PaymentRepository } from '../../domain/repositories/payment.repository.ts';

export class SqlitePaymentRepository implements PaymentRepository {
  private readonly findByIdStatement;
  private readonly findByReferenceStatement;
  private readonly findAllStatement;
  private readonly insertStatement;
  private readonly findIdByReferenceStatement;

  constructor(db: Database.Database) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS payments (
        id TEXT PRIMARY KEY NOT NULL,
        reference TEXT NOT NULL UNIQUE,
        amount REAL NOT NULL,
        status TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        customer_id TEXT NOT NULL
      )
    `);
    this.findByIdStatement = db.prepare<[string], Parameters<typeof Payment.restore>[0]>(
      'SELECT id, reference, amount, status, created_at AS createdAt, updated_at AS updatedAt, customer_id AS customerId FROM payments WHERE id = ?'
    );
    this.findByReferenceStatement = db.prepare<[string], Parameters<typeof Payment.restore>[0]>(
      'SELECT id, reference, amount, status, created_at AS createdAt, updated_at AS updatedAt, customer_id AS customerId FROM payments WHERE reference = ?'
    );
    this.findAllStatement = db.prepare<[], Parameters<typeof Payment.restore>[0]>(
      'SELECT id, reference, amount, status, created_at AS createdAt, updated_at AS updatedAt, customer_id AS customerId FROM payments ORDER BY rowid'
    );
    this.insertStatement = db.prepare<[string, string, number, string, string, string, string]>(`
      INSERT INTO payments (id, reference, amount, status, created_at, updated_at, customer_id)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT DO NOTHING
    `);
    this.findIdByReferenceStatement = db.prepare<[string], { id: string }>(
      'SELECT id FROM payments WHERE reference = ?'
    );
  }

  async save(payment: Payment): Promise<void> {
    const result = this.insertStatement.run(
      payment.id,
      payment.reference,
      payment.amount,
      payment.status,
      payment.createdAt.toISOString(),
      payment.updatedAt.toISOString(),
      payment.customerId,
    );
    if (result.changes === 0) {
      if (this.findIdByReferenceStatement.get(payment.reference)) {
        throw new ConflictError('Payment reference already exists');
      }
      throw new ConflictError('Payment ID already exists');
    }
  }

  async findById(id: string): Promise<Payment | undefined> {
    const row = this.findByIdStatement.get(id);
    return row && Payment.restore(row);
  }

  async findByReference(reference: string): Promise<Payment | undefined> {
    const row = this.findByReferenceStatement.get(reference);
    return row && Payment.restore(row);
  }

  async findAll(): Promise<Payment[]> {
    return this.findAllStatement.all().map((row) => Payment.restore(row));
  }
}
