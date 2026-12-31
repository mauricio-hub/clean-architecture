import z from 'zod';

export const CreatePaymentSchema = z.object({
    reference: z.string(),
    amount: z.number(),
    customerId: z.string(),
});

export type CreatePaymentInput = z.infer<typeof CreatePaymentSchema>;
