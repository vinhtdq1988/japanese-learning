import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ApiError } from '../api/http';
import { messages, type Language } from './messages';
import { RequestState } from './RequestState';

export function Load<T>({
  read,
  children,
  lang,
  back = '/',
  renderError,
}: {
  read: (signal: AbortSignal) => Promise<T>;
  children: (data: T) => ReactNode;
  lang: Language;
  back?: string;
  renderError?: (error: Error, retry: () => void) => ReactNode;
}) {
  const [attempt, retry] = useState(0);
  const [result, setResult] = useState<{ data: T } | { error: Error }>();
  useEffect(() => {
    const controller = new AbortController();
    read(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setResult({ data });
      },
      (error) => {
        if (!controller.signal.aborted) setResult({ error });
      },
    );
    return () => controller.abort();
  }, [read, attempt]);
  if (!result) return <RequestState language={lang} state="loading" />;
  if ('error' in result) {
    function retryRead() {
      setResult(undefined);
      retry((previous) => previous + 1);
    }
    const fallback = renderError?.(result.error, retryRead);
    if (fallback != null) return fallback;
    if (result.error instanceof ApiError && result.error.status === 404)
      return (
        <>
          <p role="alert">{messages[lang].errorNotFound}</p>
          <Link to={back}>{messages[lang].actionBack}</Link>
        </>
      );
    return (
      <RequestState
        language={lang}
        state="error"
        retry={retryRead}
      />
    );
  }
  return children(result.data);
}
