import type { CreatePaymentUseCase } from '../../application/use-cases/create-payment.use-case.ts';
import type { CreatePaymentInput } from '../schemas/create-payment.schema.ts';

export class CreatePaymentController {
    private readonly useCase: CreatePaymentUseCase;

    constructor(useCase: CreatePaymentUseCase) {
        this.useCase = useCase;
    }

    handle(input: CreatePaymentInput) {
        return this.useCase.execute(input);
    }
}
