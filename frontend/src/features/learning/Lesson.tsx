import { useCallback, useId, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSession, useSessionCompletion } from '../../app/SessionProvider';
import { ApiError } from '../../api/http';
import { prepareAnswerSound } from '../../ui/answerSound';
import { Load } from '../../ui/Load';
import { RequestState } from '../../ui/RequestState';
import { PracticeLayout, PracticeProgress } from '../../ui/PracticeLayout';
import { messages, type Language } from '../../ui/messages';
import {
  ExerciseForm,
  SnapshotContent,
  type Answer,
  type Exercise,
  type SnapshotItem,
} from './Exercises';
import { SummaryView } from './StudyFields';
import { studyError, useMutation, type Summary } from './study';

interface Snapshot {
  id: string;
  kind: 'new_unit' | 'review' | 'extra';
  status: 'in_progress' | 'completed';
  title: string;
  items: SnapshotItem[];
  exercises: Exercise[];
  answered: { exerciseId: string; isCorrect: boolean }[];
}
interface AnswerResult {
  isCorrect: boolean;
  feedback: string;
  correctAnswer?: Answer;
  duplicate: boolean;
  nextReviewDate: string | null;
}
interface AnswerEvent {
  clientEventId: string;
  exerciseId: string;
  answer: Answer;
  isRetry: boolean;
}

function newAnswerEventId(): string {
  // getRandomValues is available on HTTP origins as well as HTTPS.
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join('-');
}

export function Lesson({ item, lang }: { item: string; lang: Language }) {
  const { request } = useSession();
  const read = useCallback(
    async (signal: AbortSignal) => {
      const session = await request<Snapshot>('/sessions', {
        method: 'POST',
        body: { planItemId: item },
        signal,
      });
      const summary =
        session.status === 'completed'
          ? await request<Summary>('/sessions/' + session.id + '/complete', {
              method: 'POST',
              signal,
            })
          : undefined;
      return { session, summary };
    },
    [item, request],
  );
  return (
    <Load
      read={read}
      lang={lang}
      back="/today"
      renderError={(error) =>
        error instanceof ApiError &&
        ['PATH_PAUSED', 'PRACTICE_LOCKED', 'CLASS_MANAGED'].includes(error.code) ? (
          <>
            <p role="alert">{studyError(error, lang)}</p>
            <Link to="/path/adjust">{messages[lang].planAdjustTitle}</Link>
          </>
        ) : undefined
      }
    >
      {({ session, summary }) => (
        <OpenSession item={item} initial={session} saved={summary} lang={lang} />
      )}
    </Load>
  );
}

function OpenSession({
  item,
  initial,
  saved,
  lang,
}: {
  item: string;
  initial: Snapshot;
  saved?: Summary;
  lang: Language;
}) {
  const { request, me } = useSession();
  const { publish } = useSessionCompletion();
  const navigate = useNavigate();
  const [session, setSession] = useState(initial);
  const m = messages[lang];
  const endpoint = '/sessions/' + session.id;
  const mutation = useMutation(lang);
  const [confirmed, setConfirmed] = useState(
    () => new Set(session.answered.map((a) => a.exerciseId)),
  );
  const [queued, setQueued] = useState<AnswerEvent>();
  const [feedback, setFeedback] = useState<{
    event: AnswerEvent;
    result: AnswerResult;
  }>();
  const [correction, setCorrection] = useState<Exercise>();
  const [saving, setSaving] = useState(false);
  const promptId = useId();
  const exercise =
    correction ?? session.exercises.find((candidate) => !confirmed.has(candidate.id));

  function send(event: AnswerEvent) {
    void mutation.run(async (signal) => {
      const playSound = me?.profile.soundEnabled !== false ? prepareAnswerSound() : undefined;
      setQueued(event);
      const result = await request<AnswerResult>(endpoint + '/answers', {
        method: 'POST',
        body: event,
        signal,
      });
      signal.throwIfAborted();
      setQueued(undefined);
      setFeedback({ event, result });
      if (!event.isRetry) setConfirmed((previous) => new Set(previous).add(event.exerciseId));
      if (!result.duplicate) void playSound?.(result.isCorrect, signal);
    });
  }
  async function syncSnapshot(signal: AbortSignal) {
    const snapshot = await request<Snapshot>('/sessions', {
      method: 'POST',
      body: { planItemId: item },
      signal,
    });
    signal.throwIfAborted();
    const answered = new Set(snapshot.answered.map(({ exerciseId }) => exerciseId));
    if (
      snapshot.id !== session.id ||
      snapshot.status !== 'in_progress' ||
      !snapshot.exercises.some(({ id }) => !answered.has(id))
    ) {
      mutation.setError(m.sessionSyncError);
      return;
    }
    setSession(snapshot);
    setConfirmed(answered);
    setQueued(undefined);
    setFeedback(undefined);
    setCorrection(undefined);
  }

  function complete() {
    const hash = window.location.hash;
    const routeKey = window.history.state?.key;
    void mutation.run(async (signal) => {
      setSaving(true);
      try {
        const summary = await request<Summary>(endpoint + '/complete', { method: 'POST', signal });
        if (
          !signal.aborted &&
          window.location.hash === hash &&
          window.history.state?.key === routeKey &&
          publish({ summary, sessionId: session.id })
        )
          navigate('/today', { replace: true });
      } catch (error) {
        signal.throwIfAborted();
        if (
          error instanceof ApiError &&
          error.status === 409 &&
          error.code === 'SESSION_INCOMPLETE'
        ) {
          try {
            await syncSnapshot(signal);
          } catch {
            signal.throwIfAborted();
            mutation.setError(m.sessionSyncError);
          }
        } else if (
          error instanceof ApiError &&
          ['CLASS_MANAGED', 'PRACTICE_LOCKED', 'PATH_PAUSED'].includes(error.code)
        ) {
          throw error;
        } else {
          mutation.setError(m.completeError);
        }
      } finally {
        if (!signal.aborted) setSaving(false);
      }
    });
  }
  const correctAnswer = feedback?.result.correctAnswer;
  const feedbackExercise = session.exercises.find((e) => e.id === feedback?.event.exerciseId);
  const prompt = (feedback ? feedbackExercise : exercise)?.prompt;
  const canComplete = session.exercises.every(({ id }) => confirmed.has(id));
  return (
    <article
      className="lesson-screen study-screen"
      data-testid="session"
      data-id={session.id}
      data-kind={session.kind}
    >
      {saved ? (
        <section className="practice-card" data-testid="session-summary">
          <h2 className="lesson-title">{session.title}</h2>
          <SummaryView summary={saved} lang={lang} />
          <Link className="button-primary" to="/today">
            {m.backToToday}
          </Link>
        </section>
      ) : (
        <PracticeLayout
          lang={lang}
          heading={session.title}
          stage={feedback ? 'feedback' : (exercise?.id ?? 'complete')}
          title={
            exercise || feedback
              ? m.exerciseTitle
              : session.exercises.length
                ? m.lessonReady
                : m.exerciseTitle
          }
          reference={<SnapshotContent items={session.items} lang={lang} />}
          intro={
            <>
              <PracticeProgress
                label={m.answered}
                value={confirmed.size}
                total={session.exercises.length}
              >
                <span data-testid="answered-count">
                  {confirmed.size} / {session.exercises.length}
                </span>
              </PracticeProgress>
              {prompt && (
                <p id={promptId} className="exercise-prompt">
                  {prompt}
                </p>
              )}
            </>
          }
        >
          {feedback ? (
            <>
              <div
                className="exercise-feedback"
                data-correct={feedback.result.isCorrect}
                role="status"
              >
                <p>
                  <strong>{feedback.result.isCorrect ? m.correct : m.incorrect}</strong>
                </p>
                <p>{feedback.result.feedback}</p>
                {correctAnswer !== undefined && (
                  <p>
                    {m.correctAnswer} ·{' '}
                    {typeof correctAnswer === 'number' &&
                    feedbackExercise?.type === 'multiple_choice'
                      ? (feedbackExercise.payload.choices[correctAnswer] ?? correctAnswer)
                      : Array.isArray(correctAnswer)
                        ? correctAnswer.map((pair) => pair.join(' → ')).join(' · ')
                        : correctAnswer}
                  </p>
                )}
                {feedback.result.nextReviewDate && (
                  <p>
                    {m.nextReview} ·{' '}
                    <time data-testid="next-review">{feedback.result.nextReviewDate}</time>
                  </p>
                )}
                {feedback.result.duplicate && <p data-testid="answer-duplicate">{m.duplicate}</p>}
              </div>
              <div className="exercise-actions">
                {!feedback.result.isCorrect && feedbackExercise && (
                  <button
                    className="button-secondary"
                    data-testid="correct-answer"
                    disabled={mutation.busy}
                    onClick={() => {
                      mutation.setError('');
                      setCorrection(feedbackExercise);
                      setFeedback(undefined);
                    }}
                  >
                    {m.correction}
                  </button>
                )}
                <button
                  className="button-primary"
                  data-testid={canComplete ? 'complete-session' : 'next-exercise'}
                  disabled={mutation.busy}
                  onClick={
                    canComplete
                      ? complete
                      : () => {
                          setFeedback(undefined);
                          setCorrection(undefined);
                        }
                  }
                >
                  {canComplete ? m.finish : m.next}
                </button>
              </div>
            </>
          ) : exercise ? (
            <>
              <ExerciseForm
                key={exercise.id + ':' + Boolean(correction)}
                exercise={exercise}
                promptId={prompt ? promptId : undefined}
                lang={lang}
                disabled={mutation.busy || !!queued}
                submit={(answer) =>
                  send({
                    clientEventId: newAnswerEventId(),
                    exerciseId: exercise.id,
                    answer,
                    isRetry: Boolean(correction),
                  })
                }
              />
              {queued && !mutation.busy && (
                <button
                  className="button-secondary"
                  data-testid="retry-answer"
                  onClick={() => send(queued)}
                >
                  {m.actionRetry}
                </button>
              )}
            </>
          ) : (
            <button
              className="button-primary"
              data-testid="complete-session"
              disabled={mutation.busy}
              onClick={complete}
            >
              {m.finish}
            </button>
          )}
          {saving ? (
            <p role="status">{m.savingSession}</p>
          ) : (
            mutation.busy && <RequestState language={lang} state="submitting" />
          )}
          {mutation.error && <p role="alert">{mutation.error}</p>}
        </PracticeLayout>
      )}
    </article>
  );
}
