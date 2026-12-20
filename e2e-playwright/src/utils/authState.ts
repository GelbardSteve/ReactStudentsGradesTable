import path from 'node:path';

// The UI login (specs/ui/auth.setup.ts) is saved here as Playwright storageState
export const authFile = path.resolve(__dirname, '../../.auth/admin.auth.json');
