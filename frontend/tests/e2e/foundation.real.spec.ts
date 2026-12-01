import { expect, test } from '@playwright/test';
import { prepareAccount } from './global-setup';

test('prepared accounts expose their expected server state through the preview proxy', async ({
  request,
}) => {
  test.setTimeout(90000);
  for (const kind of ['fresh', 'pending', 'history'] as const) {
    const fixture = await prepareAccount(kind);
    const login = await request.post('/api/v1/auth/login', {
      data: { email: fixture.email, password: fixture.password },
    });
    expect(login.ok()).toBeTruthy();
    const { accessToken } = await login.json();
    const headers = { Authorization: 'Bearer ' + accessToken };
    const me = await request.get('/api/v1/me', { headers });
    if (kind === 'pending') {
      expect((await me.json()).code).toBe('ACCOUNT_PENDING_DELETION');
      continue;
    }
    expect(me.ok()).toBeTruthy();
    if (kind === 'fresh') expect((await me.json()).profile.onboardingState).toBe('not_started');
    else {
      expect((await me.json()).id).toBe(fixture.userId);
      const today = await request.get('/api/v1/today', { headers });
      expect((await today.json()).items).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ id: fixture.review, type: 'review_batch' }),
        ]),
      );
      const session = await request.post('/api/v1/sessions', {
        headers,
        data: { planItemId: fixture.item },
      });
      expect(await session.json()).toMatchObject({
        id: fixture.sessionId,
        answered: [{ exerciseId: fixture.exerciseId, isCorrect: true }],
      });
    }
  }
});
