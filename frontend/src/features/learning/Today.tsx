import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSession, useSessionCompletion } from '../../app/SessionProvider';
import { Load } from '../../ui/Load';
import { RequestState } from '../../ui/RequestState';
import { messages, type Language } from '../../ui/messages';
import { SummaryView } from './StudyFields';
import { planItemLabel, planLoadError, planNext, useMutation, type DailyPlan } from './study';

export function Today({ lang }: { lang: Language }) {
  const { request, me } = useSession();
  const completion = useSessionCompletion();
  const [recent, setRecent] = useState<ReturnType<typeof completion.take>>();
  const resultHeading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    const result = completion.take();
    if (result) setRecent(result);
  }, [completion]);
  useLayoutEffect(() => {
    if (recent) resultHeading.current?.focus();
  }, [recent]);
  const navigate = useNavigate();
  const m = messages[lang];
  const extra = useMutation(lang);
  const mastery = useMutation(lang);
  const [revision, refresh] = useState(0);
  const read = useCallback(
    (signal: AbortSignal) => request<DailyPlan>('/today', { signal }),
    [request],
  );
  return (
    <div className="study-screen day-plan">
      {recent && (
        <section
          className="practice-card"
          data-testid="recent-result"
          data-session-id={recent.sessionId}
        >
          <h2 ref={resultHeading} tabIndex={-1}>
            {m.sessionResults}
          </h2>
          <SummaryView summary={recent.summary} lang={lang} />
          {recent.summary.celebrations && me?.profile.visualEffectsEnabled !== false && (
            <div className="study-celebration" data-testid="celebration" role="status">
              <strong>{m.celebration}</strong>
              {recent.summary.celebrations.achievements.map(({ code, name, description }) => (
                <p key={code}>
                  {name} · {description}
                </p>
              ))}
            </div>
          )}
        </section>
      )}
      <Load
        key={revision}
        read={read}
        lang={lang}
        renderError={(error, retry) => {
          const state = planLoadError(error);
          if (state === 'error')
            return <RequestState language={lang} state="error" retry={retry} />;
          return (
            <RequestState
              language={lang}
              state="empty"
              detail={state === 'paused' ? m.pathPaused : m.planMissing}
              next={<Link to="/path/adjust">{m.planAdjustTitle}</Link>}
            />
          );
        }}
      >
        {(plan) => {
          const next = planNext(plan.items);
          return (
            <section
              data-testid="today"
              data-id={plan.id}
              data-date={plan.localDate}
              data-budget={plan.budgetMinutes}
            >
              {next.state === 'ready' ? (
                <Link
                  data-testid="priority-item"
                  className="button-primary"
                  to={'/lesson?item=' + next.item.id}
                >
                  {planItemLabel(next.item, lang)}
                </Link>
              ) : (
                <RequestState
                  language={lang}
                  state="empty"
                  detail={next.state === 'empty' ? m.planEmpty : m.dayDone}
                  next={
                    next.state === 'empty' ? (
                      <Link to="/path">{m.navPath}</Link>
                    ) : (
                      <Link to="/progress">{m.navProgress}</Link>
                    )
                  }
                />
              )}
              <p>
                <time dateTime={plan.localDate}>{plan.localDate}</time> · {plan.estimatedMinutes} /{' '}
                {plan.budgetMinutes} {m.minutes}
              </p>
              {plan.encouragement?.message && <p>{plan.encouragement.message}</p>}
              {plan.notice && <p>{plan.notice}</p>}
              {!plan.items.some((item) => item.type === 'review_batch') && (
                <p data-testid="no-review">{m.noReview}</p>
              )}
              <ol className="study-list">
                {plan.items.map((item) => (
                  <li
                    key={item.id}
                    data-testid="plan-item"
                    data-id={item.id}
                    data-status={item.status}
                  >
                    <Link className="plan-item-link" to={'/lesson?item=' + item.id}>
                      <div>
                        <strong>{item.title}</strong>
                        <p>
                          {item.type === 'review_batch' ? m.review + ' · ' : ''}
                          {item.estMinutes} {m.minutes} · {m[item.status]}
                        </p>
                      </div>
                      <span className="plan-item-action">{planItemLabel(item, lang)}</span>
                    </Link>
                    {item.masterableUnitId && (
                      <button
                        className="button-secondary"
                        disabled={mastery.busy}
                        onClick={() =>
                          void mastery.run(async (signal) => {
                            await request('/path/units/' + item.masterableUnitId + '/master', {
                              method: 'PUT',
                              body: { mastered: true },
                              signal,
                            });
                            signal.throwIfAborted();
                            refresh((value) => value + 1);
                          })
                        }
                      >
                        {m.markMastered}
                      </button>
                    )}
                  </li>
                ))}
              </ol>
              {mastery.error && <p role="alert">{mastery.error}</p>}
              {plan.summary && (
                <section data-testid="day-summary">
                  <SummaryView summary={plan.summary} lang={lang} />
                </section>
              )}
              <section className="study-extra" aria-label={m.extra}>
                {plan.suggestedExtra ? (
                  <Link className="button-secondary" to={'/lesson?item=' + plan.suggestedExtra.id}>
                    {m.extra} · {plan.suggestedExtra.title} · {plan.suggestedExtra.estMinutes}{' '}
                    {m.minutes}
                  </Link>
                ) : (
                  <button
                    className="button-secondary"
                    data-testid="extra"
                    disabled={extra.busy}
                    onClick={() =>
                      void extra.run(async (signal) => {
                        const item = await request<{ id: string }>('/today/extra', {
                          method: 'POST',
                          signal,
                        });
                        signal.throwIfAborted();
                        navigate('/lesson?item=' + item.id);
                      })
                    }
                  >
                    {m.extra}
                  </button>
                )}
                {extra.busy && <RequestState language={lang} state="submitting" />}
                {extra.error && (
                  <p role="alert">
                    {extra.error} <Link to="/path">{m.navPath}</Link>
                  </p>
                )}
              </section>
            </section>
          );
        }}
      </Load>
    </div>
  );
}
