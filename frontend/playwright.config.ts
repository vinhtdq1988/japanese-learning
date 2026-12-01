import { defineConfig } from '@playwright/test';

const projects = process.argv.flatMap((arg, i, args) =>
  arg === '--project' ? [args[i + 1]] : arg.startsWith('--project=') ? [arg.slice(10)] : [],
);
const real = !projects.length || projects.some((name) => name !== 'isolated');
const apiOrigin = 'http://127.0.0.1:33010';
const baseURL = 'http://127.0.0.1:4173';

export default defineConfig({
  testDir: './tests/e2e',
  globalSetup: real ? './tests/e2e/global-setup.ts' : undefined,
  use: { browserName: 'chromium', baseURL, serviceWorkers: 'block' },
  projects: [
    { name: 'real', testMatch: ['**/*.real.spec.ts', '**/build.spec.ts'] },
    { name: 'isolated', testMatch: '**/*.isolated.spec.ts' },
  ],
  webServer: [
    ...(real
      ? [
          {
            cwd: '../backend',
            command: 'pnpm exec tsx tests/web/prepare.ts setup && pnpm exec tsx src/server.ts',
            url: apiOrigin + '/health',
            env: { PORT: '33010', APP_BASE_URL: baseURL },
            timeout: 180000,
          },
        ]
      : []),
    {
      command: 'pnpm preview --host 127.0.0.1 --port 4173 --strictPort',
      url: baseURL,
      env: { JL_WEB_E2E_API_ORIGIN: apiOrigin },
    },
  ],
});
