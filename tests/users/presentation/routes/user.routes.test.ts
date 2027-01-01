import { once } from 'node:events';
import { expect, test } from 'vitest';
import { createApplication } from '../../../../src/app.composition.ts';

test('finds a registered user by the email in the URL', async () => {
  const { app, close } = createApplication(':memory:');
  const server = app.listen(0, '127.0.0.1');
  try {
    await once(server, 'listening');
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Missing TCP address');
    const url = `http://127.0.0.1:${address.port}/users`;
    const user = { name: 'Ana', email: 'ana@example.com' };
    const registration = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });
    expect(registration.status).toBe(201);
    const registered = await registration.json();
    expect(registered).toEqual({ ...user, role: 'user', id: expect.any(String) });

    const response = await fetch(`${url}/ANA@example.com`);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(registered);
  } finally {
    server.close();
    close();
  }
});
