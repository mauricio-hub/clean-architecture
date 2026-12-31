import { ConflictError } from '../../../shared/domain/errors/domain.error.ts';
import type { Payment } from '../../domain/entities/payment.entity.ts';
import type { PaymentRepository } from '../../domain/repositories/payment.repository.ts';

export class InMemoryPaymentRepository implements PaymentRepository {
    private readonly byId = new Map<string, Payment>();
    private readonly byReference = new Map<string, Payment>();

    async save(payment: Payment): Promise<void> {
        if (this.byReference.has(payment.reference)) {
            throw new ConflictError('Payment reference already exists');
        }
        if (this.byId.has(payment.id)) throw new ConflictError('Payment ID already exists');
        this.byId.set(payment.id, payment);
        this.byReference.set(payment.reference, payment);
    }

    async findById(id: string) {
        return this.byId.get(id);
    }

    async findByReference(reference: string) {
        return this.byReference.get(reference);
    }

    async findAll() {
        return Array.from(this.byId.values());
    }
}
