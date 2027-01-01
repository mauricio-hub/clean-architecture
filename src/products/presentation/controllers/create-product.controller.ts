import type { CreateProductUseCase } from '../../application/use-cases/create-product.use-case.ts';
import type { CreateProductInput } from '../schemas/create-product.schema.ts';

export class CreateProductController {
    private readonly useCase: CreateProductUseCase;

    constructor(useCase: CreateProductUseCase) {
        this.useCase = useCase;
    }

    handle(input: CreateProductInput) {
        return this.useCase.execute(input);
    }
}
