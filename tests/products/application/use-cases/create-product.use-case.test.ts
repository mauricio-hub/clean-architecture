import { expect, test } from 'vitest';
import { CreateProductUseCase } from '../../../../src/products/application/use-cases/create-product.use-case.ts';
import { InMemoryProductRepository } from '../../../../src/products/infrastructure/repositories/in-memory.product-repository.ts';

const input = { name: 'Book', description: 'Paperback', stock: 0, price: 9.99, category: 'Books', images: ['https://example.org/book.jpg'] };

test('saves the created product with the injected ID', async () => {
    const repository = new InMemoryProductRepository();
    const create = new CreateProductUseCase(repository, { generate: () => 'p1' });
    const product = await create.execute({ ...input, images: [] });
    expect(product).toEqual({ ...input, images: [], id: 'p1' });
    expect(await repository.findAll()).toEqual([product]);
});
