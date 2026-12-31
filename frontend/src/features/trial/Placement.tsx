import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { registrationEnabled } from '../../app/registration';
import { http } from '../../api/http';
import { Load } from '../../ui/Load';
import { RequestState } from '../../ui/RequestState';
import { messages, type Language } from '../../ui/messages';

interface Question {
  id: string;
  prompt: string;
  choices: string[];
}
export interface Result {
  id: string | null;
  estimatedLevel: string;
  score: number;
  total: number;
  strongTopics: string[];
  weakTopics: string[];
}
export const trialAnswers = 'jl.web.trial.answers';
export const ownedAnswers = 'jl.web.placement.pending';
export interface PlacementAnswers {
  durationSeconds: number;
  answers: { questionId: string; choice: number | null }[];
}
function Questions({
  questions,
  lang,
  timeLimitSeconds,
  submit,
  useResult,
}: {
  questions: Question[];
  lang: Language;
  timeLimitSeconds: number;
  submit?: (body: PlacementAnswers, signal: AbortSignal) => Promise<Result>;
  useResult?: (result: Result) => void;
}) {
  const m = messages[lang],
    [choices, select] = useState<Record<string, number>>({}),
    [result, setResult] = useState<Result>();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  const [index, setIndex] = useState(0);
  const [started, setStarted] = useState<number>();
  const [remaining, setRemaining] = useState(timeLimitSeconds);
  const [controller] = useState(() => new AbortController());
  useEffect(() => () => controller.abort(), [controller]);
  const submitButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (started === undefined || result || busy || error) return;
    const timer = window.setInterval(() => {
      const seconds = Math.max(0, timeLimitSeconds - Math.floor((Date.now() - started) / 1000));
      setRemaining(seconds);
      if (seconds === 0) {
        clearInterval(timer);
        submitButton.current?.click();
      }
    }, 500);
    return () => clearInterval(timer);
  }, [started, result, busy, error, timeLimitSeconds]);
  async function grade() {
    setBusy(true);
    setError('');
    const body = {
      durationSeconds: Math.min(timeLimitSeconds, Math.floor((Date.now() - started!) / 1000)),
      answers: questions.map((q) => ({
        questionId: q.id,
        choice: choices[q.id] ?? null,
      })),
    };
    try {
      const graded = submit
        ? await submit(body, controller.signal)
        : await http<Result>('/trial/placement/grade?lang=' + lang, {
            method: 'POST',
            body,
            signal: controller.signal,
          });
      if (!submit) {
        if (graded.id !== null) throw new Error(m.stateErrorTitle);
        sessionStorage.setItem(trialAnswers, JSON.stringify(body));
      }
      setResult(graded);
    } catch (e) {
      setError(e instanceof Error ? e.message : m.stateErrorTitle);
    } finally {
      setBusy(false);
    }
  }
  if (!questions.length)
    return (
      <RequestState language={lang} state="empty" next={<Link to="/trial">{m.actionBack}</Link>} />
    );
  if (result)
    return (
      <>
        <p data-testid="estimate">
          {m.estimate} · {result.estimatedLevel}
        </p>
        <p>
          {result.score} / {result.total}
        </p>
        <p>{result.strongTopics.join(', ')}</p>
        <p>{result.weakTopics.join(', ')}</p>
        {useResult ? (
          <button type="button" data-testid="apply-placement" onClick={() => useResult(result)}>
            {m.usePlacement}
          </button>
        ) : !registrationEnabled ? (
          <Link to="/trial">{m.actionBack}</Link>
        ) : (
          <Link to="/register" state={{ fromTrial: true, placement: true }}>
            {m.actionRegister}
          </Link>
        )}
      </>
    );
  if (started === undefined)
    return (
      <>
        <p>
          {questions.length} · {Math.ceil(timeLimitSeconds / 60)} {m.minutes}
        </p>
        <button data-testid="placement-start" onClick={() => setStarted(Date.now())}>
          {m.start}
        </button>
      </>
    );
  const q = questions[index],
    last = index === questions.length - 1;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void grade();
      }}
    >
      <fieldset disabled={busy}>
        <p>
          {index + 1} / {questions.length} · {Math.floor(remaining / 60)}:
          {String(remaining % 60).padStart(2, '0')}
        </p>
        <fieldset key={q.id}>
          <legend>{q.prompt}</legend>
          {q.choices.map((choice, i) => (
            <label key={i}>
              <input
                type="radio"
                name={q.id}
                checked={choices[q.id] === i}
                onChange={() => select({ ...choices, [q.id]: i })}
              />
              {choice}
            </label>
          ))}
        </fieldset>
        {index > 0 && (
          <button type="button" onClick={() => setIndex(index - 1)}>
            {m.actionBack}
          </button>
        )}
        {!last && (
          <button data-testid="placement-next" type="button" onClick={() => setIndex(index + 1)}>
            {m.next}
          </button>
        )}
        <button hidden={!last && remaining > 0 && !error} ref={submitButton} data-testid="grade">
          {m.grade}
        </button>
      </fieldset>
      {busy && <RequestState state="submitting" language={lang} />}{' '}
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
export function Placement({
  lang,
  submit,
  useResult,
}: {
  lang: Language;
  submit?: (body: PlacementAnswers, signal: AbortSignal) => Promise<Result>;
  useResult?: (result: Result) => void;
}) {
  const read = useCallback(
    (signal: AbortSignal) =>
      http<{ questions: Question[]; timeLimitSeconds: number }>(
        '/placement/questions?lang=' + lang,
        {
          signal,
        },
      ),
    [lang],
  );
  return (
    <Load read={read} lang={lang}>
      {(data) => <Questions {...data} lang={lang} submit={submit} useResult={useResult} />}
    </Load>
  );
}
