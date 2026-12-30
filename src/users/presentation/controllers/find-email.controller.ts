import type { FindEmailUserUseCase } from "../../application/use-cases/find-user.use-case.ts";



export class FindUserEmailController{
    private readonly findUserEmailUseCase:FindEmailUserUseCase

    constructor(findUserEmailUseCase: FindEmailUserUseCase){
        this.findUserEmailUseCase = findUserEmailUseCase
    }


    async handle(email: string){
        return this.findUserEmailUseCase.execute(email)
    }
}
