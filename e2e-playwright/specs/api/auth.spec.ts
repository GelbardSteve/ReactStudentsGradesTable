import * as allure from 'allure-js-commons';
import { ApiClient } from '../../api/apiClient/apiClient';
import { AuthService } from '../../api/services/authService';
import { config } from '../../config/config';
import { expect, test } from '../../fixtures/api.fixtures';

test.describe('Auth API', () => {
  test.beforeEach(async () => {
    await allure.epic('API');
    await allure.feature('Auth');
  });

  test('login with valid credentials returns a token', async ({ apiRequest }) => {
    const response = await new AuthService(new ApiClient(apiRequest)).login(config.user);

    expect(response.token).toMatch(/^[0-9a-f]{64}$/);
    expect(response.email).toBe(config.user.email);
  });

  test('login with a wrong password returns 401', async ({ apiRequest }) => {
    const response = await new ApiClient(apiRequest).send('POST', '/auth/login', {
      email: config.user.email,
      password: `${config.user.password}-wrong`,
    });

    expect(response.status()).toBe(401);
    expect(await response.json()).toEqual({ error: 'Invalid email or password' });
  });

  test('a protected route without a token returns 401', async ({ apiRequest }) => {
    const response = await new ApiClient(apiRequest).send('GET', '/classes');

    expect(response.status()).toBe(401);
  });

  test('logout ends the session', async ({ apiRequest }) => {
    // Its own session, so the shared `api` fixture stays logged in
    const client = new ApiClient(apiRequest);
    const auth = new AuthService(client);
    const { token } = await auth.login(config.user);
    client.setToken(token);

    expect(await auth.logout()).toEqual({ loggedOut: true });
    expect((await client.send('GET', '/classes')).status()).toBe(401);
  });
});
