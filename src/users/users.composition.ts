import type Database from 'better-sqlite3';
import { SqliteUserRepository } from './infrastructure/repositories/sqlite.user-repository.ts';
import { UuidAdapter } from "../shared/infrastructure/adapters/uuid.adapter.ts";
import { RegisterUserUseCase } from "./application/use-cases/register-user.use-case.ts";
import { RegisterUserController } from "./presentation/controllers/register-user.controller.ts";
import { createUserRoutes } from "./presentation/routes/user.routes.ts";
import { FindUserEmailController } from "./presentation/controllers/find-email.controller.ts";
import { FindEmailUserUseCase } from "./application/use-cases/find-user.use-case.ts";

export function createUsersRouter(db: Database.Database) {
    const repository = new SqliteUserRepository(db);
    const registerUser = new RegisterUserUseCase(repository, new UuidAdapter());
    const findUser = new FindEmailUserUseCase(repository);

    return createUserRoutes(
        new RegisterUserController(registerUser),
        new FindUserEmailController(findUser),
    );
}
