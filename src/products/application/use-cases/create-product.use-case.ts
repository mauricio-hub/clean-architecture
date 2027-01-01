import type { IdGenerator } from '../../../shared/domain/ports/id-generator.ts';
import { Product, type CreateProductData } from '../../domain/entities/product.entity.ts';
import type { ProductRepository } from '../../domain/repositories/product.repository.ts';

export class CreateProductUseCase {
    private readonly repository: ProductRepository;
    private readonly idGenerator: IdGenerator;

    constructor(repository: ProductRepository, idGenerator: IdGenerator) {
        this.repository = repository;
        this.idGenerator = idGenerator;
    }

    async execute(input: CreateProductData): Promise<Product> {
        const product = Product.create(input, this.idGenerator);
        await this.repository.save(product);
        return product;
    }
}
