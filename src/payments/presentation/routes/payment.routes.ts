import { json, Router } from 'express';
import { requireJson } from '../../../server/presentation/http/require-json.ts';
import { validateBody } from '../../../server/presentation/http/validate-body.ts';
import type { CreatePaymentController } from '../controllers/create-payment.controller.ts';
import type { FindPaymentController } from '../controllers/find-payment.controller.ts';
import type { ListPaymentsController } from '../controllers/list-payments.controller.ts';
import { CreatePaymentSchema } from '../schemas/create-payment.schema.ts';

export function createPaymentRoutes(
    create: CreatePaymentController,
    find: FindPaymentController,
    list: ListPaymentsController,
) {
    const router = Router();

    router.post('/', requireJson, json({ limit: '64kb' }), validateBody(CreatePaymentSchema),
        async (request, response) => {
            response.status(201).json(await create.handle(request.body));
        });

    router.get('/', async (_request, response) => {
        response.json(await list.handle());
    });

    router.get('/:id', async (request, response) => {
        response.json(await find.handle(request.params.id));
    });

    router.all('/', (_request, response) => {
        response.set('Allow', 'GET, HEAD, POST').status(405).json({ error: 'Method not allowed' });
    });

    router.all('/:id', (_request, response) => {
        response.set('Allow', 'GET, HEAD').status(405).json({ error: 'Method not allowed' });
    });

    return router;
}
