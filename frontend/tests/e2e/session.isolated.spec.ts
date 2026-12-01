import { expect, test } from '@playwright/test';
import { Session } from '../../src/app/session';

test('parallel 401s share a refresh and logout discards its late response', async () => {
  const originalFetch = globalThis.fetch;
  const originalStorage = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  const storage = new Map<string, string>();
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: {
      setItem: (key: string, value: string) => storage.set(key, value),
      getItem: (key: string) => storage.get(key) ?? null,
      removeItem: (key: string) => storage.delete(key),
    },
  });
  const tokens = { accessToken: 'access', refreshToken: 'refresh', expiresIn: 900 };
  let refreshes = 0;
  let release!: (response: Response) => void;
  const pendingRefresh = new Promise<Response>((resolve) => {
    release = resolve;
  });
  const session = new Session();
  globalThis.fetch = async (url) => {
    switch (String(url)) {
      case '/api/v1/me':
        return Response.json({ id: 'learner', status: 'active' });
      case '/api/v1/auth/refresh':
        refreshes++;
        return pendingRefresh;
      case '/api/v1/auth/logout':
        return new Response(null, { status: 204 });
      default:
        return Response.json({ code: 'UNAUTHORIZED' }, { status: 401 });
    }
  };
  try {
    await session.signIn(async () => tokens);
    const { generation } = session.snapshot();
    const results = Promise.allSettled(
      ['/today', '/progress'].map((path) => session.request('learner', generation, path)),
    );
    await expect.poll(() => refreshes).toBe(1);
    await session.logout();
    release(Response.json({ ...tokens, accessToken: 'late' }));
    for (const result of await results)
      expect(result).toMatchObject({ status: 'rejected', reason: { name: 'AbortError' } });
    expect(refreshes).toBe(1);
    expect(session.snapshot().status).toBe('guest');
    expect(storage.size).toBe(0);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalStorage) Object.defineProperty(globalThis, 'sessionStorage', originalStorage);
    else Reflect.deleteProperty(globalThis, 'sessionStorage');
  }
});
