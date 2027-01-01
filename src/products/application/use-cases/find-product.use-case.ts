import { NotFoundError } from '../../../shared/domain/errors/domain.error.ts';
import type { Product } from '../../domain/entities/product.entity.ts';
import type { ProductRepository } from '../../domain/repositories/product.repository.ts';

export class FindProductUseCase {
    private readonly repository: ProductRepository;

    constructor(repository: ProductRepository) {
        this.repository = repository;
    }

    async execute(id: string): Promise<Product> {
        const product = await this.repository.findById(id);
        if (!product) throw new NotFoundError('Product not found');
        return product;
    }
}
