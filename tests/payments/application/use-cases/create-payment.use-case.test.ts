import { expect, test } from 'vitest';
import { CreatePaymentUseCase } from '../../../../src/payments/application/use-cases/create-payment.use-case.ts';
import { InMemoryPaymentRepository } from '../../../../src/payments/infrastructure/repositories/in-memory.payment-repository.ts';
import { ConflictError } from '../../../../src/shared/domain/errors/domain.error.ts';

const input = { reference: 'PAY-001', amount: 150000, customerId: 'customer-001' };
const ids = { generate: () => 'id' };

test('CreatePayment through an injected repository', async () => {
    const repository = new InMemoryPaymentRepository();
    const useCase = new CreatePaymentUseCase(repository, ids);
    const payment = await useCase.execute(input);
    expect(await repository.findById(payment.id)).toEqual(payment);
    await expect(useCase.execute(input)).rejects.toThrow(ConflictError);
});
