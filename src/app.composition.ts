import { mkdirSync } from 'node:fs';
import Database from 'better-sqlite3';
import { Router } from 'express';
import { createExpressApp } from './server/presentation/config/express.config.ts';
import { createPublicRouter } from './server/presentation/routes/public.routes.ts';
import { createUsersRouter } from './users/users.composition.ts';
import { createPaymentsRouter } from './payments/payments.composition.ts';
import { createProductsRouter } from './products/products.composition.ts';

export function createApplication(filename = 'data/users.sqlite') {
    if (filename === 'data/users.sqlite') mkdirSync('data', { recursive: true });
    const db = new Database(filename);
    const close = () => {
        if (db.open) db.close();
    };

    try {
        return { app: createApp(db), close };
    } catch (error) {
        close();
        throw error;
    }
}

export function createApp(db: Database.Database) {
    const router = Router();
    router.use('/', createPublicRouter());
    router.use('/users', createUsersRouter(db));
    router.use('/payments', createPaymentsRouter(db));
    router.use('/products', createProductsRouter(db));

    return createExpressApp(router);
}
