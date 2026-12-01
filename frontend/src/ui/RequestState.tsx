import type { ReactNode } from 'react';
import { messages, type Language } from './messages';

type Props = { language: Language } & (
  | { state: 'loading' | 'submitting' }
  | { state: 'empty'; next: ReactNode; detail?: string }
  | { state: 'error'; retry: () => void; detail?: string }
);

export function RequestState(props: Props) {
  const m = messages[props.language];
  if (props.state === 'error')
    return (
      <section role="alert">
        <p>{props.detail ?? m.stateErrorTitle}</p>
        <button onClick={props.retry}>{m.actionRetry}</button>
      </section>
    );
  if (props.state === 'empty')
    return (
      <section>
        <p>{props.detail ?? m.stateEmptyTitle}</p>
        {props.next}
      </section>
    );
  return (
    <p role="status" aria-live="polite">
      {props.state === 'loading' ? m.stateLoading : m.submitting}
    </p>
  );
}
