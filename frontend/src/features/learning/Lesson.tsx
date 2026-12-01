import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSession } from '../../app/SessionProvider';
import { ApiError } from '../../api/http';
import { prepareAnswerSound } from '../../ui/answerSound';
import { Load } from '../../ui/Load';
import { RequestState } from '../../ui/RequestState';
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
  status: string;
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
      {({ session, summary }) => <OpenSession session={session} saved={summary} lang={lang} />}
    </Load>
  );
}

function OpenSession({
  session,
  saved,
  lang,
}: {
  session: Snapshot;
  saved?: Summary;
  lang: Language;
}) {
  const { request, me } = useSession();
  const m = messages[lang];
  const endpoint = '/sessions/' + session.id;
  const mutation = useMutation(lang);
  const [confirmed, setConfirmed] = useState(
    () => new Set(session.answered.map((a) => a.exerciseId)),
  );
  const [queued, setQueued] = useState<AnswerEvent>();
  const [feedback, setFeedback] = useState<{ event: AnswerEvent; result: AnswerResult }>();
  const [correction, setCorrection] = useState<Exercise>();
  const [summary, setSummary] = useState(saved);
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
      setQueued(undefined);
      setFeedback({ event, result });
      if (!event.isRetry) setConfirmed((previous) => new Set(previous).add(event.exerciseId));
      if (!result.duplicate) void playSound?.(result.isCorrect, signal);
    });
  }
  const correctAnswer = feedback?.result.correctAnswer;
  const feedbackExercise = session.exercises.find((e) => e.id === feedback?.event.exerciseId);
  const celebrations = saved ? undefined : summary?.celebrations;
  return (
    <article data-testid="session" data-id={session.id} data-kind={session.kind}>
      <h2>{session.title}</h2>
      {summary ? (
        <>
          <section data-testid="session-summary">
            <SummaryView summary={summary} lang={lang} />
          </section>
          {celebrations && me?.profile.visualEffectsEnabled !== false && (
            <section className="study-celebration" data-testid="celebration" role="status">
              <h2>{m.celebration}</h2>
              {celebrations.achievements.map((achievement) => (
                <p key={achievement.code}>
                  {achievement.name} · {achievement.description}
                </p>
              ))}
            </section>
          )}
        </>
      ) : (
        <>
          <SnapshotContent items={session.items} lang={lang} />
          <p data-testid="answered-count">
            {confirmed.size} / {session.exercises.length}
          </p>
          {feedback ? (
            <section aria-live="polite">
              <p>
                {feedback.result.isCorrect ? m.correct : m.incorrect} · {feedback.result.feedback}
              </p>
              {correctAnswer !== undefined && (
                <p>
                  {m.correctAnswer} ·{' '}
                  {typeof correctAnswer === 'number' && feedbackExercise?.type === 'multiple_choice'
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
              <div className="study-actions">
                {!feedback.result.isCorrect && feedbackExercise && (
                  <button
                    data-testid="correct-answer"
                    onClick={() => {
                      setCorrection(feedbackExercise);
                      setFeedback(undefined);
                    }}
                  >
                    {m.correction}
                  </button>
                )}
                <button
                  data-testid="next-exercise"
                  onClick={() => {
                    setFeedback(undefined);
                    setCorrection(undefined);
                  }}
                >
                  {m.next}
                </button>
              </div>
            </section>
          ) : exercise ? (
            <>
              <ExerciseForm
                key={exercise.id + ':' + Boolean(correction)}
                exercise={exercise}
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
                <button data-testid="retry-answer" onClick={() => send(queued)}>
                  {m.actionRetry}
                </button>
              )}
            </>
          ) : (
            <button
              data-testid="complete-session"
              disabled={mutation.busy}
              onClick={() =>
                void mutation.run(async (signal) => {
                  setSummary(
                    await request<Summary>(endpoint + '/complete', { method: 'POST', signal }),
                  );
                })
              }
            >
              {m.finish}
            </button>
          )}
          {mutation.busy && <RequestState language={lang} state="submitting" />}
          {mutation.error && <p role="alert">{mutation.error}</p>}
        </>
      )}
    </article>
  );
}
