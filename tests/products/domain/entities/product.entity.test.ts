import { expect, test } from 'vitest';
import { Product } from '../../../../src/products/domain/entities/product.entity.ts';
import { ValidationError } from '../../../../src/shared/domain/errors/domain.error.ts';

const input = { name: 'Book', description: 'Paperback', stock: 0, price: 9.99, category: 'Books', images: ['https://example.org/book.jpg'] };
const ids = { generate: () => 'p1' };

test('normalizes text and protects images', () => {
    const product = Product.create({ ...input, name: ' Book ' }, ids);
    expect(product).toEqual({ ...input, id: 'p1' });
    expect(product.images).not.toBe(input.images);
    expect(Object.isFrozen(product.images)).toBe(true);
});

test.each([
    { name: ' ' }, { description: ' ' }, { category: ' ' }, { stock: -1 },
    { stock: 1.5 }, { price: 0 }, { price: Infinity }, { images: ['invalid'] },
])('rejects %j', patch => {
    expect(() => Product.create({ ...input, ...patch }, ids)).toThrow(ValidationError);
});
