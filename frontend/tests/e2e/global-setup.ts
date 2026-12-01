import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

export async function prepareAccount(kind: 'fresh' | 'pending' | 'history') {
  const cwd = fileURLToPath(new URL('../../../backend/', import.meta.url));
  const { stdout } = await promisify(execFile)(
    process.execPath,
    ['--import', 'tsx', 'tests/web/prepare.ts', kind],
    { cwd },
  );
  return JSON.parse(stdout.trim());
}

export default async function globalSetup() {
  const origin = process.env.JL_WEB_E2E_MAILPIT_ORIGIN ?? 'http://127.0.0.1:8025';
  const response = await fetch(new URL('/api/v1/messages?limit=1', origin), {
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok || !Array.isArray((await response.json()).messages))
    throw new Error('Mailpit API unavailable at ' + origin);
}
