import type Database from 'better-sqlite3';
import { SqlitePaymentRepository } from './infrastructure/repositories/sqlite.payment-repository.ts';
import { createPaymentRoutes } from './presentation/routes/payment.routes.ts';
import { CreatePaymentUseCase } from './application/use-cases/create-payment.use-case.ts';
import { CreatePaymentController } from './presentation/controllers/create-payment.controller.ts';
import { FindPaymentUseCase } from './application/use-cases/find-payment.use-case.ts';
import { FindPaymentController } from './presentation/controllers/find-payment.controller.ts';
import { ListPaymentsUseCase } from './application/use-cases/list-payments.use-case.ts';
import { ListPaymentsController } from './presentation/controllers/list-payments.controller.ts';
import { UuidAdapter } from "../shared/infrastructure/adapters/uuid.adapter.ts";

export function createPaymentsRouter(db: Database.Database) {
    const repository = new SqlitePaymentRepository(db);
    const createPayment = new CreatePaymentUseCase(repository, new UuidAdapter());
    const findPayment = new FindPaymentUseCase(repository);
    const listPayments = new ListPaymentsUseCase(repository);

    return createPaymentRoutes(
        new CreatePaymentController(createPayment),
        new FindPaymentController(findPayment),
        new ListPaymentsController(listPayments),
    );
}
