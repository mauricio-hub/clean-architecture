import { expect, test } from 'vitest';
import { once } from 'node:events';
import { createApplication } from '../../../../src/app.composition.ts';

const input = { reference: 'PAY-001', amount: 150000, customerId: 'customer-001' };

test('creates and reads payments through HTTP', async () => {
    const { app, close } = createApplication(':memory:');
    const server = app.listen(0, '127.0.0.1');
    try {
        await once(server, 'listening');
        const address = server.address();
        if (!address || typeof address === 'string') throw new Error('Missing address');
        const url = 'http://127.0.0.1:' + address.port + '/payments';
        const post = (body: unknown) => fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });

        expect(await (await fetch(url)).json()).toEqual([]);
        expect((await post({})).status).toBe(400);
        expect((await post({ ...input, amount: 0 })).status).toBe(400);
        const response = await post(input);
        expect(response.status).toBe(201);
        const payment = await response.json();
        expect(payment).toEqual({
            ...input, id: expect.any(String), status: 'pending',
            createdAt: expect.any(String), updatedAt: payment.createdAt,
        });
        const detail = url + '/' + payment.id;
        expect((await post(input)).status).toBe(409);
        expect((await fetch(url + '/missing')).status).toBe(404);
        expect((await fetch(detail, { method: 'DELETE' })).status).toBe(405);
        expect((await fetch(url, { method: 'PUT' })).status).toBe(405);
        expect(await (await fetch(detail)).json()).toEqual(payment);
        expect(await (await fetch(url)).json()).toEqual([payment]);
    } finally {
        server.close();
        close();
    }
});
