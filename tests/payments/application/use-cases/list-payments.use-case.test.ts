import { expect, test } from 'vitest';
import { ListPaymentsUseCase } from '../../../../src/payments/application/use-cases/list-payments.use-case.ts';
import { Payment } from '../../../../src/payments/domain/entities/payment.entity.ts';
import { InMemoryPaymentRepository } from '../../../../src/payments/infrastructure/repositories/in-memory.payment-repository.ts';

const input = { reference: 'PAY-001', amount: 150000, customerId: 'customer-001' };
const ids = { generate: () => 'id' };

test('ListPayments through an injected repository', async () => {
    const repository = new InMemoryPaymentRepository();
    const useCase = new ListPaymentsUseCase(repository);
    expect(await useCase.execute()).toEqual([]);
    const payment = Payment.create(input, ids);
    await repository.save(payment);
    expect(await useCase.execute()).toEqual([payment]);
});
