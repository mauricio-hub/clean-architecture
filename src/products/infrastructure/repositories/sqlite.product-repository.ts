import type Database from 'better-sqlite3';
import { Product } from '../../domain/entities/product.entity.ts';
import type { ProductRepository } from '../../domain/repositories/product.repository.ts';

interface ProductRow {
  id: string;
  name: string;
  description: string;
  stock: number;
  price: number;
  category: string;
  images: string;
}

export class SqliteProductRepository implements ProductRepository {
  private readonly find;
  private readonly findAllRows;
  private readonly upsert;

  constructor(db: Database.Database) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        description TEXT NOT NULL,
        stock INTEGER NOT NULL,
        price REAL NOT NULL,
        category TEXT NOT NULL,
        images TEXT NOT NULL
      )
    `);
    this.find = db.prepare<[string], ProductRow>(`
      SELECT id, name, description, stock, price, category, images
      FROM products WHERE id = ?
    `);
    this.findAllRows = db.prepare<[], ProductRow>(`
      SELECT id, name, description, stock, price, category, images
      FROM products ORDER BY rowid
    `);
    this.upsert = db.prepare<[string, string, string, number, number, string, string]>(`
      INSERT INTO products (id, name, description, stock, price, category, images)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        description = excluded.description,
        stock = excluded.stock,
        price = excluded.price,
        category = excluded.category,
        images = excluded.images
    `);
  }

  async save(product: Product): Promise<void> {
    this.upsert.run(
      product.id,
      product.name,
      product.description,
      product.stock,
      product.price,
      product.category,
      JSON.stringify(product.images),
    );
  }

  async findById(id: string): Promise<Product | undefined> {
    const row = this.find.get(id);
    return row && this.restore(row);
  }

  async findAll(): Promise<Product[]> {
    return this.findAllRows.all().map(row => this.restore(row));
  }

  private restore(row: ProductRow): Product {
    return Product.restore({ ...row, images: JSON.parse(row.images) as string[] });
  }
}
