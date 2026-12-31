import { Router } from "express";
import { InMemoryPaymentRepository } from './payments/infrastructure/repositories/in-memory.payment-repository.ts';
import { createPaymentRoutes } from './payments/presentation/routes/payment.routes.ts';
import { CreatePaymentUseCase } from './payments/application/use-cases/create-payment.use-case.ts';
import { CreatePaymentController } from './payments/presentation/controllers/create-payment.controller.ts';
import { FindPaymentUseCase } from './payments/application/use-cases/find-payment.use-case.ts';
import { FindPaymentController } from './payments/presentation/controllers/find-payment.controller.ts';
import { ListPaymentsUseCase } from './payments/application/use-cases/list-payments.use-case.ts';
import { ListPaymentsController } from './payments/presentation/controllers/list-payments.controller.ts';
import { UuidAdapter } from "./shared/infrastructure/adapters/uuid.adapter.ts";
import { createExpressApp } from "./server/presentation/config/express.config.ts";
import { createPublicRouter } from "./server/presentation/routes/public.routes.ts";
import { InMemoryUserRepository } from "./users/infrastructure/repositories/in-memory.user-repository.ts";
import { RegisterUserUseCase } from "./users/application/use-cases/register-user.use-case.ts";
import { RegisterUserController } from "./users/presentation/controllers/register-user.controller.ts";
import { createUserRoutes } from "./users/presentation/routes/user.routes.ts";
import { FindUserEmailController } from "./users/presentation/controllers/find-email.controller.ts";
import { FindEmailUserUseCase } from "./users/application/use-cases/find-user.use-case.ts";





export function createApp() {

    // Initialize repositories
    const userRepository = new InMemoryUserRepository();
    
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
    


    return createExpressApp(router);

}
