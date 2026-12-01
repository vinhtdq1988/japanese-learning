import {
  createContext,
  useContext,
  useCallback,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { flushSync } from 'react-dom';
import { Session } from './session';
import type { RequestOptions } from '../api/http';

const Context = createContext<Session | null>(null);
export function SessionProvider({ children }: { children: ReactNode }) {
  const [session] = useState(() => new Session());
  const state = useSyncExternalStore(session.subscribe, session.snapshot);
  useLayoutEffect(() => {
    void session.resume();
    const resume = () =>
      flushSync(() => {
        void session.resume();
      });
    const pageshow = (event: PageTransitionEvent) => {
      if (event.persisted) resume();
    };
    const pagehide = () => flushSync(session.suspend);
    window.addEventListener('pagehide', pagehide);
    window.addEventListener('pageshow', pageshow);
    window.addEventListener('popstate', resume);
    return () => {
      window.removeEventListener('pagehide', pagehide);
      window.removeEventListener('pageshow', pageshow);
      window.removeEventListener('popstate', resume);
    };
  }, [session]);
  return (
    <Context.Provider key={state.generation} value={session}>
      {children}
    </Context.Provider>
  );
}
export function useSession() {
  const session = useContext(Context);
  if (!session) throw new Error('Missing SessionProvider');
  const state = useSyncExternalStore(session.subscribe, session.snapshot);
  return {
    ...state,
    signIn: session.signIn,
    logout: session.logout,
    restore: session.restore,
    verify: session.resume,
    request: useCallback(
      <T,>(path: string, options?: RequestOptions) =>
        session.request<T>(state.me?.id ?? '', state.generation, path, options),
      [session, state.me?.id, state.generation],
    ),
  };
}
