import { expect, test } from 'vitest';
import { Product } from '../../../../src/products/domain/entities/product.entity.ts';
import { InMemoryProductRepository } from '../../../../src/products/infrastructure/repositories/in-memory.product-repository.ts';

const input = { name: 'Book', description: 'Paperback', stock: 0, price: 9.99, category: 'Books', images: ['https://example.org/book.jpg'] };

test('stores by ID and isolates list results', async () => {
    const repository = new InMemoryProductRepository();
    const product = Product.create(input, { generate: () => 'p1' });
    expect(await repository.findById(product.id)).toBeUndefined();
    await repository.save(product);
    (await repository.findAll()).pop();
    expect(await repository.findById(product.id)).toEqual(product);
    expect(await repository.findAll()).toEqual([product]);
});
