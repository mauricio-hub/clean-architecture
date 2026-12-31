import { NotFoundError } from '../../../shared/domain/errors/domain.error.ts';
import type { Payment } from '../../domain/entities/payment.entity.ts';
import type { PaymentRepository } from '../../domain/repositories/payment.repository.ts';

export class FindPaymentUseCase {
    private readonly repository: PaymentRepository;

    constructor(repository: PaymentRepository) {
        this.repository = repository;
    }

    async execute(id: string): Promise<Payment> {
        const payment = await this.repository.findById(id);
        if (!payment) throw new NotFoundError('Payment not found');
        return payment;
    }
}
