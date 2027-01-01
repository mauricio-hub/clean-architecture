import type Database from 'better-sqlite3';
import { SqliteProductRepository } from './infrastructure/repositories/sqlite.product-repository.ts';
import { createProductRoutes } from './presentation/routes/product.routes.ts';
import { CreateProductUseCase } from './application/use-cases/create-product.use-case.ts';
import { CreateProductController } from './presentation/controllers/create-product.controller.ts';
import { FindProductUseCase } from './application/use-cases/find-product.use-case.ts';
import { FindProductController } from './presentation/controllers/find-product.controller.ts';
import { ListProductsUseCase } from './application/use-cases/list-products.use-case.ts';
import { ListProductsController } from './presentation/controllers/list-products.controller.ts';
import { UuidAdapter } from "../shared/infrastructure/adapters/uuid.adapter.ts";

export function createProductsRouter(db: Database.Database) {
    const repository = new SqliteProductRepository(db);
    const createProduct = new CreateProductUseCase(repository, new UuidAdapter());
    const findProduct = new FindProductUseCase(repository);
    const listProducts = new ListProductsUseCase(repository);

    return createProductRoutes(
        new CreateProductController(createProduct),
        new FindProductController(findProduct),
        new ListProductsController(listProducts),
    );
}
