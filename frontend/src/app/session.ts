import { ApiError, http, type RequestOptions } from '../api/http';
import type { Language } from '../ui/messages';
import type { StudySettings } from '../features/learning/study';

export interface Tokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}
export interface Me {
  id: string;
  email: string;
  role: string;
  status: 'active' | 'pending_deletion' | 'disabled';
  learningSource: 'personal' | 'class';
  profile: StudySettings & {
    language: Language;
    displayName?: string;
    paused?: boolean;
    soundEnabled?: boolean;
    visualEffectsEnabled?: boolean;
    onboardingState: 'not_started' | 'in_progress' | 'completed';
  };
}
type Status = 'checking' | 'guest' | 'active' | 'pending' | 'disabled' | 'error';
const key = 'jl.web.session';
function valid(value: Tokens | null): value is Tokens {
  return (
    !!value &&
    typeof value.accessToken === 'string' &&
    !!value.accessToken &&
    typeof value.refreshToken === 'string' &&
    !!value.refreshToken &&
    Number.isFinite(value.expiresIn)
  );
}

export class Session {
  private tokens: Tokens | null = null;
  private lifetime = new AbortController();
  private refreshFlight?: Promise<void>;
  private verification = 0;
  private afterSignIn?: (me: Me) => void;
  private owner?: string;
  private listeners = new Set<() => void>();
  private state: { status: Status; me?: Me; generation: number } = {
    status: 'checking',
    generation: 0,
  };
  snapshot = () => this.state;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
  private publish(status: Status, me?: Me) {
    this.state = { generation: this.state.generation, status, me };
    for (const listener of this.listeners) listener();
  }
  private save(tokens: Tokens | null) {
    this.tokens = tokens
      ? {
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
          expiresIn: tokens.expiresIn,
        }
      : null;
    if (tokens) sessionStorage.setItem(key, JSON.stringify(this.tokens));
    else sessionStorage.removeItem(key);
  }
  private reset(status: Status, tokens: Tokens | null = null) {
    this.lifetime.abort();
    this.lifetime = new AbortController();
    this.refreshFlight = undefined;
    this.afterSignIn = undefined;
    if (status !== 'checking') sessionStorage.removeItem('jl.web.placement.pending');
    this.owner = undefined;
    this.state = { status, generation: this.state.generation + 1 };
    this.save(tokens);
    this.publish(status);
  }
  // Read the tab's current credentials again on history restoration.
  resume = async () => {
    let tokens: Tokens | null = null;
    try {
      tokens = JSON.parse(sessionStorage.getItem(key) ?? 'null');
    } catch {
      /* discard malformed storage */
    }
    if (!valid(tokens)) {
      this.reset('guest');
      return;
    }
    if (tokens.refreshToken !== this.tokens?.refreshToken) this.reset('checking', tokens);
    await this.verify();
  };
  signIn = async (
    authenticate: (signal: AbortSignal) => Promise<Tokens>,
    verified?: (me: Me) => void,
  ) => {
    if (this.state.status !== 'guest') this.reset('guest');
    this.lifetime.abort();
    this.lifetime = new AbortController();
    const signal = this.lifetime.signal;
    const tokens = await authenticate(signal);
    signal.throwIfAborted();
    if (!valid(tokens)) throw new Error('Invalid authentication response');
    this.save(tokens);
    this.afterSignIn = verified;
    await this.verify();
  };
  logout = async () => {
    const token = this.tokens?.accessToken;
    this.reset('guest');
    if (token) await http('/auth/logout', { method: 'POST' }, token);
  };
  private refresh() {
    if (!this.refreshFlight) {
      const signal = this.lifetime.signal;
      this.refreshFlight = http<Tokens>('/auth/refresh', {
        method: 'POST',
        body: { refreshToken: this.tokens?.refreshToken },
        signal,
      })
        .then((tokens) => {
          signal.throwIfAborted();
          if (!valid(tokens)) throw new Error('Invalid refresh response');
          this.save(tokens);
        })
        .catch((error) => {
          signal.throwIfAborted();
          if (error instanceof ApiError && error.status === 401) this.reset('guest');
          else if (error instanceof ApiError && error.code === 'ACCOUNT_DISABLED')
            this.reset('disabled');
          throw error;
        })
        .finally(() => {
          if (!signal.aborted) this.refreshFlight = undefined;
        });
    }
    return this.refreshFlight;
  }
  private async authorized<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const lifetime = this.lifetime.signal;
    const signal = options.signal ? AbortSignal.any([options.signal, lifetime]) : lifetime;
    const send = async () => {
      signal.throwIfAborted();
      const data = await http<T>(path, { ...options, signal }, this.tokens!.accessToken);
      signal.throwIfAborted();
      return data;
    };
    const token = this.tokens!.accessToken;
    try {
      try {
        return await send();
      } catch (error) {
        signal.throwIfAborted();
        if (!(error instanceof ApiError) || error.status !== 401) throw error;
        // Password-confirming forms can return 401 even with a valid bearer.
        if (
          path !== '/me' &&
          typeof options.body === 'object' &&
          options.body &&
          ('currentPassword' in options.body || 'password' in options.body)
        ) {
          await this.authorized<Me>('/me');
          signal.throwIfAborted();
          if (token === this.tokens?.accessToken) throw error;
          return await send();
        }
        if (token === this.tokens?.accessToken) await this.refresh();
        try {
          return await send();
        } catch (retryError) {
          signal.throwIfAborted();
          if (retryError instanceof ApiError && retryError.status === 401) this.reset('guest');
          throw retryError;
        }
      }
    } catch (error) {
      signal.throwIfAborted();
      if (error instanceof ApiError && error.code === 'ACCOUNT_DISABLED') this.reset('disabled');
      if (error instanceof ApiError && error.code === 'ACCOUNT_PENDING_DELETION')
        this.reset('pending', this.tokens);
      throw error;
    }
  }
  suspend = () => {
    this.verification++;
    this.publish('checking');
  };
  private verify = async () => {
    const attempt = ++this.verification;
    const signal = this.lifetime.signal;
    this.publish('checking');
    try {
      const me = await this.authorized<Me>('/me');
      signal.throwIfAborted();
      if (attempt !== this.verification) return;
      if (!me.id || (this.owner && this.owner !== me.id)) {
        this.reset('guest');
        return;
      }
      if (me.status === 'disabled') this.reset('disabled');
      else if (me.status === 'pending_deletion') this.reset('pending', this.tokens);
      else if (me.status === 'active') {
        this.owner = me.id;
        this.afterSignIn?.(me);
        this.afterSignIn = undefined;
        this.publish('active', me);
      } else this.reset('guest');
    } catch {
      if (!signal.aborted && attempt === this.verification) this.publish('error');
    }
  };
  restore = async () => {
    if (this.state.status !== 'pending') throw new Error('Recovery session required');
    const signal = this.lifetime.signal;
    await this.authorized('/account/restore', { method: 'POST' });
    signal.throwIfAborted();
    await this.refresh();
    signal.throwIfAborted();
    await this.verify();
  };
  async request<T>(owner: string, generation: number, path: string, options: RequestOptions = {}) {
    if (
      this.state.status !== 'active' ||
      owner !== this.state.me?.id ||
      generation !== this.state.generation
    )
      throw new DOMException('Session changed', 'AbortError');
    const signal = this.lifetime.signal;
    const data = await this.authorized<T>(path, options);
    signal.throwIfAborted();
    if (path === '/me' && this.state.status === 'active') {
      const me = data as Me;
      if (me.id === owner && me.status === 'active') this.publish('active', me);
    }
    if (path === '/account/delete' && options.method === 'POST') this.reset('guest');
    return data;
  }
}
