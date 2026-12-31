import { expect, test } from 'vitest';
import { Payment } from '../../../../src/payments/domain/entities/payment.entity.ts';
import { InMemoryPaymentRepository } from '../../../../src/payments/infrastructure/repositories/in-memory.payment-repository.ts';
import { ConflictError } from '../../../../src/shared/domain/errors/domain.error.ts';

const input = { reference: 'PAY-001', amount: 150000, customerId: 'customer-001' };
const ids = { generate: () => 'id' };

test('stores payments and rejects duplicate references', async () => {
    const repository = new InMemoryPaymentRepository();
    const payment = Payment.create(input, ids);
    await repository.save(payment);
    await expect(repository.save(Payment.create(input, { generate: () => 'other' }))).rejects.toThrow(ConflictError);
    expect(await repository.findById(payment.id)).toEqual(payment);
    expect(await repository.findByReference(input.reference)).toEqual(payment);
    expect(await repository.findAll()).toEqual([payment]);
});
