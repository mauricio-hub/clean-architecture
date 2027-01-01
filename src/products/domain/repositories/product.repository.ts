import type { Product } from '../entities/product.entity.ts';

export interface ProductRepository {
    save(product: Product): Promise<void>;
    findById(id: string): Promise<Product | undefined>;
    findAll(): Promise<Product[]>;
}
