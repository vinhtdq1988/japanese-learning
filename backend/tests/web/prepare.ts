import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { buildApp } from '../../src/app.js';
import { registerApiRoutes } from '../../src/api/routes.js';
import { loadConfig } from '../../src/config.js';
import { createDb } from '../../src/db/client.js';
import { runMigrations } from '../../src/db/migrate.js';
import { FakeClock } from '../../src/engine/clock.js';
import { InMemoryJobQueue } from '../../src/jobs/boss.js';
import { seedContent } from '../../src/seed/index.js';
import { InMemoryEmailSender } from '../../src/services/email.js';
import { ContractClient, newcomerOnboarding, registerUser } from '../contract/client.js';
import { finishPlanItem, getToday, startSession, submit } from '../integration/lesson-helpers.js';

const mode = process.argv[2];
assert(
  mode && ['setup', 'fresh', 'pending', 'history'].includes(mode),
  'Expected setup, fresh, pending or history',
);
const config = loadConfig();
assert.equal(config.NODE_ENV, 'test');
const url = new URL(config.DATABASE_URL);
assert(['postgres:', 'postgresql:'].includes(url.protocol));
assert.equal(url.hostname, '127.0.0.1');
assert.equal(url.pathname, '/japanese_learning_e2e');
assert.equal(url.search, '');
const handle = createDb(config.DATABASE_URL);
try {
  const { rows } = await handle.pool.query(
    "select current_database() as name, current_setting('server_version_num')::int as version",
  );
  assert.equal(rows[0].name, 'japanese_learning_e2e');
  assert.equal(Math.floor(rows[0].version / 10000), 16, 'PostgreSQL 16 required');
  if (mode === 'setup') {
    await runMigrations(config.DATABASE_URL);
    await seedContent(handle.db);
  } else {
    const clock = new FakeClock(new Date());
    const jobQueue = new InMemoryJobQueue();
    const emailSender = new InMemoryEmailSender();
    const app = await buildApp(
      { config, db: handle.db, clock, jobQueue, emailSender },
      { logger: false, registerRoutes: registerApiRoutes },
    );
    const ctx = {
      app,
      config,
      handle,
      clock,
      jobQueue,
      emailSender,
      close: async () => {
        await app.close();
      },
    };
    const api = new ContractClient(app);
    const timezone = 'Asia/Ho_Chi_Minh';
    try {
      if (mode === 'history') clock.advanceDays(-1);
      const user = await registerUser(api, {
        email: 'web-' + randomUUID() + '@example.com',
        timezone,
      });
      if (mode === 'history') {
        // Complete yesterday's lesson so the engine schedules a real review for today.
        const me = await api.get('/me', { token: user.accessToken });
        assert.equal(me.status, 200);
        const learner = { user, token: user.accessToken, userId: me.body.id as string };
        const onboarding = await api.post('/onboarding/complete', {
          token: learner.token,
          body: newcomerOnboarding({ timezone, dailyMinutes: 30 }),
        });
        assert.equal(onboarding.status, 200);
        const yesterday = await getToday(api, learner);
        const prior = await finishPlanItem(api, ctx, learner, yesterday.items[0].id);
        clock.advanceDays(1);
        const { email, password } = learner.user;
        const login = await api.post('/auth/login', { body: { email, password } });
        assert.equal(login.status, 200);
        learner.token = login.body.accessToken;
        const today = await getToday(api, learner);
        const findItem = (type: string) =>
          today.items.find((item: { type: string }) => item.type === type)?.id;
        const item = findItem('new_unit');
        const review = findItem('review_batch');
        assert(item && review, 'Expected a new unit and a due review');
        const session = await startSession(api, learner, item);
        const exerciseId = session.exercises[0].id;
        const answer = await submit(api, ctx, learner, session.id, exerciseId);
        assert.equal(answer.status, 200);
        assert.equal(answer.body.isCorrect, true);
        const progress = await api.get('/progress', { token: learner.token });
        assert.equal(progress.status, 200);
        console.log(
          JSON.stringify({
            email,
            password,
            userId: learner.userId,
            item,
            review,
            sessionId: session.id,
            exerciseId,
            answer: answer.body,
            previousSummary: prior.summary,
            previousItem: yesterday.items[0].id,
            today,
            progress: progress.body,
          }),
        );
      } else {
        if (mode === 'pending') {
          const response = await api.post('/account/delete', {
            token: user.accessToken,
            body: { password: user.password },
          });
          assert.equal(response.status, 200);
        }
        console.log(JSON.stringify({ email: user.email, password: user.password }));
      }
    } finally {
      await app.close();
    }
  }
} finally {
  await handle.close();
}
