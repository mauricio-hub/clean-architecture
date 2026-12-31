import { ConflictError } from '../../../shared/domain/errors/domain.error.ts';
import type { IdGenerator } from '../../../shared/domain/ports/id-generator.ts';
import { Payment, type CreatePaymentData } from '../../domain/entities/payment.entity.ts';
import type { PaymentRepository } from '../../domain/repositories/payment.repository.ts';

export class CreatePaymentUseCase {
    private readonly repository: PaymentRepository;
    private readonly idGenerator: IdGenerator;

    constructor(repository: PaymentRepository, idGenerator: IdGenerator) {
        this.repository = repository;
        this.idGenerator = idGenerator;
    }

    async execute(input: CreatePaymentData): Promise<Payment> {
        const payment = Payment.create(input, this.idGenerator);
        if (await this.repository.findByReference(payment.reference)) {
            throw new ConflictError('Payment reference already exists');
        }
        await this.repository.save(payment);
        return payment;
    }
}
