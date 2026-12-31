import { afterEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { registerAuthRoutes } from '../../src/api/auth.js';
import { buildApp } from '../../src/app.js';
import { loadConfig } from '../../src/config.js';
import type { Database } from '../../src/db/client.js';
import { InMemoryJobQueue } from '../../src/jobs/boss.js';
import { InMemoryEmailSender } from '../../src/services/email.js';

const baseEnv = {
  NODE_ENV: 'test',
  DATABASE_URL: 'postgres://unused',
  JWT_SECRET: 'test-secret-test-secret-test-secret-123456',
  SMTP_URL: 'smtp://localhost:1025',
  APP_BASE_URL: 'http://localhost:8080',
};

let app: FastifyInstance | undefined;
afterEach(async () => {
  await app?.close();
  app = undefined;
});

describe('REGISTRATION_ENABLED', () => {
  it('mặc định mở; chỉ nhận true/false', () => {
    expect(loadConfig(baseEnv).REGISTRATION_ENABLED).toBe(true);
    expect(loadConfig({ ...baseEnv, REGISTRATION_ENABLED: 'false' }).REGISTRATION_ENABLED).toBe(
      false,
    );
    expect(() => loadConfig({ ...baseEnv, REGISTRATION_ENABLED: '0' })).toThrowError(
      /REGISTRATION_ENABLED/,
    );
  });

  it('false → POST /auth/register trả 403 mà không chạm CSDL', async () => {
    app = await buildApp(
      {
        config: loadConfig({ ...baseEnv, REGISTRATION_ENABLED: 'false' }),
        db: {} as Database,
        emailSender: new InMemoryEmailSender(),
        jobQueue: new InMemoryJobQueue(),
      },
      { registerRoutes: registerAuthRoutes },
    );
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/register',
      payload: { email: 'a@example.com', password: 'MatKhau123!', displayName: 'A' },
    });
    expect(res.statusCode).toBe(403);
    expect(res.json().code).toBe('REGISTRATION_DISABLED');
  });
});
