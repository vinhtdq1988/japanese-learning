export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields?: Record<string, string>,
  ) {
    super(message);
  }
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
}

// Rỗng = API cùng origin (dev, chế độ HTTP); bản HTTPS đặt origin của tên miền API lúc build.
// `?.`: test Playwright import file này trong Node, nơi không có import.meta.env.
const apiBase = (import.meta.env?.VITE_API_ORIGIN ?? '') + '/api/v1';

export async function http<T>(
  path: string,
  options: RequestOptions = {},
  token?: string,
): Promise<T> {
  if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\'))
    throw new Error('Invalid API path');
  const headers = new Headers({ Accept: 'application/json' });
  if (token) headers.set('Authorization', 'Bearer ' + token);
  if (options.body !== undefined) headers.set('Content-Type', 'application/json');
  const response = await fetch(apiBase + path, {
    method: options.method,
    headers,
    signal: options.signal,
    cache: 'no-store',
    redirect: 'error',
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  const text = await response.text();
  if (!response.ok) {
    let error;
    try {
      error = JSON.parse(text);
    } catch {
      /* A proxy can return a non-JSON error. */
    }
    throw new ApiError(
      response.status,
      error?.code ?? 'HTTP_ERROR',
      error?.message ?? response.statusText,
      error?.fields,
    );
  }
  return (text ? JSON.parse(text) : undefined) as T;
}
