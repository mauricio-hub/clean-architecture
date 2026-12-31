import { expect, expectTypeOf, test } from 'vitest';
import { Payment } from '../../../../src/payments/domain/entities/payment.entity.ts';
import { ValidationError } from '../../../../src/shared/domain/errors/domain.error.ts';

const input = { reference: 'PAY-001', amount: 150000, customerId: 'customer-001' };
const ids = { generate: () => 'id' };

test('supports the four payment statuses', () => {
    expectTypeOf<Payment['status']>().toEqualTypeOf<'pending' | 'completed' | 'failed' | 'refounded'>();
});

test('initializes a pending payment', () => {
    const payment = Payment.create(input, ids);
    expect(payment).toMatchObject({ ...input, id: 'id', status: 'pending' });
    expect(payment.createdAt).toBeInstanceOf(Date);
    expect(payment.updatedAt).toEqual(payment.createdAt);
    expect(Object.isFrozen(payment)).toBe(true);
});

test.each([{ amount: -1 }, { amount: Infinity }, { reference: ' ' }, { customerId: ' ' }])(
    'rejects invalid data %o', invalid => {
        expect(() => Payment.create({ ...input, ...invalid }, ids)).toThrow(ValidationError);
    }
);
