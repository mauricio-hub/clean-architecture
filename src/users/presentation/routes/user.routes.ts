import { json, Router } from "express";
import { ConflictError, ValidationError } from "../../../shared/domain/errors/domain.error.ts";
import type { RegisterUserUseCase } from "../../application/use-cases/register-user.use-case.ts";

export function createUserRoutes(registerUser: RegisterUserUseCase) {
    const router = Router();

    router.post("/", json(), async (request, response) => {
        const { name, email } = request.body ?? {};
        if (typeof name !== "string" || typeof email !== "string") {
            response.status(400).json({ message: "Name and email must be strings" });
            return;
        }

        try {
            const user = await registerUser.execute(name, email);
            response.status(201).json(user);
        } catch (error) {
            if (error instanceof ValidationError || error instanceof ConflictError) {
                response.status(error instanceof ConflictError ? 409 : 400).json({ message: error.message });
                return;
            }
            throw error;
        }
    });

    return router;
}
