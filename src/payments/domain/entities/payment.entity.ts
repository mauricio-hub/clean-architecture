import type { IdGenerator } from '../../../shared/domain/ports/id-generator.ts';
import { ValidationError } from '../../../shared/domain/errors/domain.error.ts';

const paymentStatus = ['pending', 'completed', 'failed', 'refounded'] as const;
export type PaymentStatus = (typeof paymentStatus)[number];

export interface CreatePaymentData {
    reference: string;
    amount: number;
    customerId: string;
}

export class Payment {
    readonly id: string;
    readonly reference: string;
    readonly amount: number;
    readonly status: PaymentStatus = 'pending';
    readonly createdAt: Date;
    readonly updatedAt: Date;
    readonly customerId: string;

    private constructor(id: string, data: CreatePaymentData) {
        this.id = id;
        this.reference = data.reference;
        this.amount = data.amount;
        this.customerId = data.customerId;
        this.createdAt = new Date();
        this.updatedAt = new Date(this.createdAt);
        Object.freeze(this);
    }

    static create(input: CreatePaymentData, idGenerator: IdGenerator): Payment {
        const reference = input.reference.trim();
        const customerId = input.customerId.trim();
        const { amount } = input;
        if (!reference) throw new ValidationError('Reference is required');
        if (!customerId) throw new ValidationError('Customer ID is required');
        if (!Number.isFinite(amount) || amount <= 0) {
            throw new ValidationError('Amount must be a positive finite number');
        }
        return new Payment(idGenerator.generate(), { reference, amount, customerId });
    }
}
