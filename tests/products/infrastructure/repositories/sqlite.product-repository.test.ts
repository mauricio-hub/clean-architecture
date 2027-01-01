import Database from 'better-sqlite3';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { Product } from '../../../../src/products/domain/entities/product.entity.ts';
import { SqliteProductRepository } from '../../../../src/products/infrastructure/repositories/sqlite.product-repository.ts';

const makeProduct = (id: string, name: string, images: readonly string[] = []) => Product.create({
  name,
  description: `${name} description`,
  stock: 3,
  price: 12.5,
  category: 'Books',
  images,
}, { generate: () => id });

test('returns undefined for an unknown ID and stores products by ID', async ({ onTestFinished }) => {
  const db = new Database(':memory:');
  onTestFinished(() => { db.close(); });
  const repository = new SqliteProductRepository(db);
  const product = makeProduct('p1', 'Book', ['https://example.org/book.jpg']);

  expect(await repository.findById('missing')).toBeUndefined();
  await repository.save(product);
  expect(await repository.findById(product.id)).toStrictEqual(product);
});

test('preserves insertion order when replacing a product with the same ID', async ({ onTestFinished }) => {
  const db = new Database(':memory:');
  onTestFinished(() => { db.close(); });
  const repository = new SqliteProductRepository(db);
  const first = makeProduct('p1', 'First');
  const second = makeProduct('p2', 'Second');
  const replacement = makeProduct('p1', 'Updated first');

  await repository.save(first);
  await repository.save(second);
  await repository.save(replacement);

  expect(await repository.findAll()).toStrictEqual([replacement, second]);
});

test('restores products and JSON images after reopening the database', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'products-'));
  const path = join(dir, 'products.sqlite');
  let db = new Database(path);
  const product = makeProduct('p1', 'Book', ['https://example.org/book.jpg', 'https://example.org/cover.png']);
  try {
    await new SqliteProductRepository(db).save(product);
    db.close();
    db = new Database(path);
    const repository = new SqliteProductRepository(db);
    expect(await repository.findById(product.id)).toStrictEqual(product);
    expect(await repository.findAll()).toStrictEqual([product]);
  } finally {
    if (db.open) db.close();
    rmSync(dir, { recursive: true });
  }
});
