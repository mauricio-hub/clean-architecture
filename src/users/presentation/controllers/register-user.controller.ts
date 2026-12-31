import type { RegisterUserUseCase } from "../../application/use-cases/register-user.use-case.ts";
import type { RegisterUserInput } from "../schemas/register-user.schema.ts";


export class RegisterUserController {
    private readonly registerUserUseCase: RegisterUserUseCase;


    constructor(registerUserUseCase: RegisterUserUseCase) {
        this.registerUserUseCase = registerUserUseCase;
    }


    //TODO: Implement the register method to handle user registration requests

    async handle(input:RegisterUserInput) {
        return this.registerUserUseCase.execute({
            name:input.name,
            email:input.email
        })
    }
}