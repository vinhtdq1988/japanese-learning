import { expect, type APIRequestContext, type Page } from '@playwright/test';
import { prepareAccount } from './global-setup';

export async function learner(
  page: Page,
  request: APIRequestContext,
  kind: 'fresh' | 'history' = 'fresh',
) {
  const account = await prepareAccount(kind);
  const login = await request.post('/api/v1/auth/login', {
    data: { email: account.email, password: account.password },
  });
  expect(login.ok()).toBeTruthy();
  const tokens = await login.json();
  await page.addInitScript((value) => {
    if (!sessionStorage.getItem('jl.web.session'))
      sessionStorage.setItem('jl.web.session', JSON.stringify(value));
  }, tokens);
  async function api(path: string, method = 'GET', data?: object) {
    const response = await request.fetch('/api/v1' + path, {
      method,
      data,
      headers: { Authorization: 'Bearer ' + tokens.accessToken },
    });
    expect(response.ok(), path + ' returned ' + response.status()).toBeTruthy();
    return response.status() === 204 ? undefined : response.json();
  }
  return { account, api };
}
