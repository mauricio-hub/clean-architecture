import { json, response, Router } from "express";
import { ConflictError, ValidationError } from "../../../shared/domain/errors/domain.error.ts";
import type { RegisterUserUseCase } from "../../application/use-cases/register-user.use-case.ts";
import { requireJson } from "../../../server/presentation/http/require-json.ts";
import { validateBody } from "../../../server/presentation/http/validate-body.ts";
import { RegisterUserSchema } from "../schemas/register-user.schema.ts";
import type { RegisterUserController } from "../controllers/register-user.controller.ts";
import type { FindUserEmailController } from "../controllers/find-email.controller.ts";

export function createUserRoutes(
    registerUserController: RegisterUserController,
    findEmailUserConttroller:FindUserEmailController
) {
    const router = Router();

    router.post("/",
        requireJson,
        json({ limit: '64kb' }),
        validateBody(RegisterUserSchema),

        async (request, response) => {
            const body = request.body
            const user = await registerUserController.handle(body)
            response.status(201).json(user)
      
        });

    router.get('/:email',async (req,res)=>{
          
        const email = req.params.email

        const user = await findEmailUserConttroller.handle(email)
         
        res.status(200).json(user)

    })   

    router.all('/', (_request, response) => {
        response.set('Allow', 'POST').status(405)
            .json({
                error: 'metodo no permitdo'
            })
    })

    return router;
}
