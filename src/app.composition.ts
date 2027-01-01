import { mkdirSync } from 'node:fs';
import Database from 'better-sqlite3';
import { SqliteUserRepository } from './users/infrastructure/repositories/sqlite.user-repository.ts';
import { Router } from "express";
import { InMemoryPaymentRepository } from './payments/infrastructure/repositories/in-memory.payment-repository.ts';
import { createPaymentRoutes } from './payments/presentation/routes/payment.routes.ts';
import { CreatePaymentUseCase } from './payments/application/use-cases/create-payment.use-case.ts';
import { CreatePaymentController } from './payments/presentation/controllers/create-payment.controller.ts';
import { FindPaymentUseCase } from './payments/application/use-cases/find-payment.use-case.ts';
import { FindPaymentController } from './payments/presentation/controllers/find-payment.controller.ts';
import { ListPaymentsUseCase } from './payments/application/use-cases/list-payments.use-case.ts';
import { ListPaymentsController } from './payments/presentation/controllers/list-payments.controller.ts';
import { InMemoryProductRepository } from './products/infrastructure/repositories/in-memory.product-repository.ts';
import { createProductRoutes } from './products/presentation/routes/product.routes.ts';
import { CreateProductUseCase } from './products/application/use-cases/create-product.use-case.ts';
import { CreateProductController } from './products/presentation/controllers/create-product.controller.ts';
import { FindProductUseCase } from './products/application/use-cases/find-product.use-case.ts';
import { FindProductController } from './products/presentation/controllers/find-product.controller.ts';
import { ListProductsUseCase } from './products/application/use-cases/list-products.use-case.ts';
import { ListProductsController } from './products/presentation/controllers/list-products.controller.ts';
import { UuidAdapter } from "./shared/infrastructure/adapters/uuid.adapter.ts";
import { createExpressApp } from "./server/presentation/config/express.config.ts";
import { createPublicRouter } from "./server/presentation/routes/public.routes.ts";
import type { UserRepository } from './users/domain/repositories/user.repository.ts';
import { InMemoryUserRepository } from "./users/infrastructure/repositories/in-memory.user-repository.ts";
import { RegisterUserUseCase } from "./users/application/use-cases/register-user.use-case.ts";
import { RegisterUserController } from "./users/presentation/controllers/register-user.controller.ts";
import { createUserRoutes } from "./users/presentation/routes/user.routes.ts";
import { FindUserEmailController } from "./users/presentation/controllers/find-email.controller.ts";
import { FindEmailUserUseCase } from "./users/application/use-cases/find-user.use-case.ts";

export function createApplication(filename = 'data/users.sqlite') {
    if (filename === 'data/users.sqlite') mkdirSync('data', { recursive: true });
    const db = new Database(filename);
    const close = () => {
        if (db.open) db.close();
    };

    try {
        return { app: createSqliteApp(db), close };
    } catch (error) {
        close();
        throw error;
    }
}

export function createSqliteApp(db: Database.Database) {
    return createApp(new SqliteUserRepository(db));
}

export function createApp(userRepository: UserRepository = new InMemoryUserRepository()) {
    
    // Initialize use cases
    const registerUserUseCase = new RegisterUserUseCase(userRepository, new UuidAdapter());

    // Initialize controllers
    const registerUserController = new RegisterUserController(registerUserUseCase)

    const findEmailUseCase = new FindEmailUserUseCase(userRepository)

    const findEmailUserController = new  FindUserEmailController(findEmailUseCase)
    
    const router = Router();

    router.use("/", createPublicRouter());

    //TODO: /users
    router.use('/users',createUserRoutes(registerUserController,findEmailUserController))


    const paymentRepository = new InMemoryPaymentRepository();
    const createPayment = new CreatePaymentController(new CreatePaymentUseCase(paymentRepository, new UuidAdapter()));
    const findPayment = new FindPaymentController(new FindPaymentUseCase(paymentRepository));
    const listPayments = new ListPaymentsController(new ListPaymentsUseCase(paymentRepository));
    router.use('/payments', createPaymentRoutes(createPayment, findPayment, listPayments));
    const productRepository = new InMemoryProductRepository();
    const createProduct = new CreateProductController(new CreateProductUseCase(productRepository, new UuidAdapter()));
    const findProduct = new FindProductController(new FindProductUseCase(productRepository));
    const listProducts = new ListProductsController(new ListProductsUseCase(productRepository));
    router.use('/products', createProductRoutes(createProduct, findProduct, listProducts));
    


    return createExpressApp(router);

}
