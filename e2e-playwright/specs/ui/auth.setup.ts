import fs from 'node:fs';
import path from 'node:path';
import { ApiClient } from '../../api/apiClient/apiClient';
import { AuthService } from '../../api/services/authService';
import { test as setup } from '../../fixtures/api.fixtures';
import { authFile } from '../../src/utils/authState';
import { config } from '../../config/config';

// Logs in once and saves the session as auth.json, so UI tests start logged in.
// The app keeps its session in localStorage (adminToken, adminEmail), so that is what we store.
// Its own login (not the api fixture): this session is for the browser and must stay open.
setup('login as admin user', async ({ apiRequest, baseURL }) => {
  const { token, email } = await new AuthService(new ApiClient(apiRequest)).login(config.user);

  fs.mkdirSync(path.dirname(authFile), { recursive: true });
  fs.writeFileSync(
    authFile,
    JSON.stringify({
      cookies: [],
      origins: [
        {
          origin: new URL(baseURL!).origin,
          localStorage: [
            { name: 'adminToken', value: token },
            { name: 'adminEmail', value: email },
          ],
        },
      ],
    }),
  );
});
