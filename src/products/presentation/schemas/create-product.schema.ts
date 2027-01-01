import z from 'zod';

export const CreateProductSchema = z.object({
    name: z.string(),
    description: z.string(),
    stock: z.number(),
    price: z.number(),
    category: z.string(),
    images: z.array(z.string()),
});

export type CreateProductInput = z.infer<typeof CreateProductSchema>;
