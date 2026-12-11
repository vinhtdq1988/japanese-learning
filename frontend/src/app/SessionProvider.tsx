import {
  createContext,
  useContext,
  useCallback,
  useLayoutEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { flushSync } from 'react-dom';
import { Session } from './session';
import type { RequestOptions } from '../api/http';
import type { Summary } from '../features/learning/study';

const Context = createContext<Session | null>(null);
type CompletedSession = { sessionId: string; summary: Summary };
const CompletionContext = createContext<{
  publish: (result: CompletedSession) => boolean;
  take: () => CompletedSession | undefined;
} | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session] = useState(() => new Session());
  const state = useSyncExternalStore(session.subscribe, session.snapshot);
  const owner = state.me?.id;
  const generation = state.generation;
  const completion = useMemo(() => {
    let pending: CompletedSession | undefined;
    function isCurrent() {
      const current = session.snapshot();
      return (
        !!owner &&
        current.status === 'active' &&
        current.me?.id === owner &&
        current.generation === generation
      );
    }
    return {
      publish(result: CompletedSession) {
        if (!isCurrent()) return false;
        pending = result;
        return true;
      },
      take() {
        const result = pending;
        pending = undefined;
        return isCurrent() ? result : undefined;
      },
    };
  }, [session, owner, generation]);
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
      <CompletionContext.Provider value={completion}>{children}</CompletionContext.Provider>
    </Context.Provider>
  );
}
export function useSessionCompletion() {
  const completion = useContext(CompletionContext);
  if (!completion) throw new Error('Missing SessionProvider');
  return completion;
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
