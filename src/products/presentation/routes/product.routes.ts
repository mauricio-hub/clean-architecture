import { json, Router } from 'express';
import { requireJson } from '../../../server/presentation/http/require-json.ts';
import { validateBody } from '../../../server/presentation/http/validate-body.ts';
import type { CreateProductController } from '../controllers/create-product.controller.ts';
import type { FindProductController } from '../controllers/find-product.controller.ts';
import type { ListProductsController } from '../controllers/list-products.controller.ts';
import { CreateProductSchema } from '../schemas/create-product.schema.ts';

export function createProductRoutes(
    create: CreateProductController,
    find: FindProductController,
    list: ListProductsController,
) {
    const router = Router();

    router.post('/', requireJson, json({ limit: '64kb' }), validateBody(CreateProductSchema),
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
