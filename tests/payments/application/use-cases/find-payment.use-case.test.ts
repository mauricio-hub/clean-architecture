import { expect, test } from 'vitest';
import { FindPaymentUseCase } from '../../../../src/payments/application/use-cases/find-payment.use-case.ts';
import { Payment } from '../../../../src/payments/domain/entities/payment.entity.ts';
import { InMemoryPaymentRepository } from '../../../../src/payments/infrastructure/repositories/in-memory.payment-repository.ts';
import { NotFoundError } from '../../../../src/shared/domain/errors/domain.error.ts';

const input = { reference: 'PAY-001', amount: 150000, customerId: 'customer-001' };
const ids = { generate: () => 'id' };

test('FindPayment through an injected repository', async () => {
    const repository = new InMemoryPaymentRepository();
    const useCase = new FindPaymentUseCase(repository);
    await expect(useCase.execute('missing')).rejects.toThrow(NotFoundError);
    const payment = Payment.create(input, ids);
    await repository.save(payment);
    expect(await useCase.execute(payment.id)).toEqual(payment);
});
