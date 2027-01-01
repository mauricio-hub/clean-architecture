import { expect, test } from 'vitest';
import { once } from 'node:events';
import { createApplication } from '../../../../src/app.composition.ts';

const input = { name: 'Book', description: 'Paperback', stock: 0, price: 9.99, category: 'Books', images: ['https://example.org/book.jpg'] };

test('creates, finds and lists products without saving invalid requests', async () => {
    const { app, close } = createApplication(':memory:');
    const server = app.listen(0, '127.0.0.1');
    try {
        await once(server, 'listening');
        const address = server.address();
        if (!address || typeof address === 'string') throw new Error('Missing address');
        const url = 'http://127.0.0.1:' + address.port + '/products';
        const post = (body: string, type = 'application/json') => fetch(url, {
            method: 'POST', headers: { 'Content-Type': type }, body,
        });

        expect((await fetch(url)).status).toBe(200);
        expect((await post('{}')).status).toBe(400);
        expect((await post('{')).status).toBe(400);
        expect((await post('{}', 'text/plain')).status).toBe(415);
        expect((await post(JSON.stringify('x'.repeat(65536)))).status).toBe(413);
        expect((await post(JSON.stringify({ ...input, stock: -1 }))).status).toBe(400);
        expect(await (await fetch(url)).json()).toEqual([]);

        const response = await post(JSON.stringify(input));
        expect(response.status).toBe(201);
        const product = await response.json();
        expect(product).toEqual({ ...input, id: expect.stringMatching(/^[0-9a-f-]{36}$/i) });
        const detail = await fetch(url + '/' + product.id);
        expect(detail.status).toBe(200);
        expect(await detail.json()).toEqual(product);
        expect(await (await fetch(url)).json()).toEqual([product]);
        expect((await fetch(url + '/missing')).status).toBe(404);
    } finally {
        server.close();
        close();
    }
});
