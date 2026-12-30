import { Router } from "express";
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
    const registerUserUseCase = new RegisterUserUseCase(userRepository);

    // Initialize controllers
    const registerUserController = new RegisterUserController(registerUserUseCase)

    const findEmailUseCase = new FindEmailUserUseCase(userRepository)

    const findEmailUserController = new  FindUserEmailController(findEmailUseCase)
    
    const router = Router();

    router.use("/", createPublicRouter());

    //TODO: /users
    router.use('/users',createUserRoutes(registerUserController,findEmailUserController))


    //TODO: /payments
    


    return createExpressApp(router);

}
