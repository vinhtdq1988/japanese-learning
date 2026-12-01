import { useCallback, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { http } from '../../api/http';
import { prepareAnswerSound } from '../../ui/answerSound';
import { Load } from '../../ui/Load';
import { RequestState } from '../../ui/RequestState';
import { PracticeLayout, PracticeProgress } from '../../ui/PracticeLayout';
import { messages, type Language } from '../../ui/messages';

type Exercise = {
  id: string;
  prompt: string;
  feedbackCorrect: string;
  feedbackIncorrect: string;
} & (
  | {
      type: 'multiple_choice';
      payload: { choices: string[] };
      answerKey: { correctIndex: number };
    }
  | {
      type: 'matching';
      payload: { left: string[]; right: string[] };
      answerKey: { pairs: [string, string][] };
    }
  | {
      type: 'fill_blank';
      payload: { hint?: string };
      answerKey: { acceptedAnswers: string[] };
    }
);
type Unit = {
  id: string;
  title: string;
  items: { id: string; japanese: string; reading?: string; meaning: string }[];
  exercises: Exercise[];
};
const normalize = (s: string) =>
  s
    .replace(/[！-～]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();

function Question({
  ex,
  lang,
  next,
}: {
  ex: Exercise;
  lang: Language;
  next: (correct: boolean) => void;
}) {
  const [index, select] = useState(-1),
    [input, fill] = useState(''),
    [pairs, match] = useState<Record<number, string>>({});
  const [correct, grade] = useState<boolean>();
  const m = messages[lang];
  let ready: boolean, check: boolean, answer: string;
  if (ex.type === 'multiple_choice') {
    ready = index >= 0;
    check = index === ex.answerKey.correctIndex;
    answer = ex.payload.choices[ex.answerKey.correctIndex];
  } else if (ex.type === 'matching') {
    ready = ex.payload.left.every((_, i) => !!pairs[i]);
    const given = new Set(ex.payload.left.map((left, i) => JSON.stringify([left, pairs[i]])));
    check =
      given.size === ex.answerKey.pairs.length &&
      ex.answerKey.pairs.every((p) => given.has(JSON.stringify(p)));
    answer = ex.answerKey.pairs.map((p) => p.join(' → ')).join(', ');
  } else {
    ready = !!input.trim();
    check = ex.answerKey.acceptedAnswers.some((s) => normalize(s) === normalize(input));
    answer = ex.answerKey.acceptedAnswers[0];
  }
  return (
    <form
      className="exercise-form"
      onSubmit={(event) => {
        event.preventDefault();
        if (ready && correct === undefined) {
          grade(check);
          void prepareAnswerSound()(check);
        }
      }}
    >
      <fieldset className="exercise-fields" disabled={correct !== undefined}>
        <legend>{ex.prompt}</legend>
        {ex.type === 'multiple_choice' &&
          ex.payload.choices.map((s, i) => (
            <label className="exercise-choice" key={i}>
              <input type="radio" name="choice" checked={index === i} onChange={() => select(i)} />
              {s}
            </label>
          ))}
        {ex.type === 'fill_blank' && (
          <label className="exercise-input">
            {ex.payload.hint ?? m.answer}
            <input value={input} onChange={(e) => fill(e.target.value)} />
          </label>
        )}
        {ex.type === 'matching' &&
          ex.payload.left.map((left, i) => (
            <label className="exercise-input" key={i}>
              {left}
              <select
                aria-label={left}
                value={pairs[i] ?? ''}
                onChange={(e) => match({ ...pairs, [i]: e.target.value })}
              >
                <option value="">{m.choose}</option>
                {ex.payload.right.map((r, j) => (
                  <option key={j}>{r}</option>
                ))}
              </select>
            </label>
          ))}
      </fieldset>
      {correct === undefined ? (
        <div className="exercise-actions">
          <button className="button-primary" data-testid="check" disabled={!ready}>
            {m.check}
          </button>
        </div>
      ) : (
        <>
          <p className="exercise-feedback" data-correct={correct} role="status">
            {correct ? ex.feedbackCorrect : ex.feedbackIncorrect}
            {!correct && ' · ' + answer}
          </p>
          <div className="exercise-actions">
            <button
              className="button-primary"
              type="button"
              data-testid="next"
              ref={(button) => button?.focus()}
              onClick={() => next(correct)}
            >
              {m.next}
            </button>
          </div>
        </>
      )}
    </form>
  );
}
function LessonRun({ units, lang }: { units: Unit[]; lang: Language }) {
  const navigate = useNavigate(),
    m = messages[lang];
  const [unitIndex, setUnit] = useState(0),
    [step, setStep] = useState(-1),
    [score, setScore] = useState(0);
  const unit = units[unitIndex];
  if (!unit)
    return (
      <RequestState language={lang} state="empty" next={<Link to="/trial">{m.actionBack}</Link>} />
    );
  function advance() {
    if (unitIndex + 1 < units.length) {
      setUnit(unitIndex + 1);
      setStep(-1);
      return;
    }
    void http('/trial/events', {
      method: 'POST',
      body: { event: 'lesson_completed' },
    }).catch(() => {});
    navigate('/trial/finished', {
      state: {
        score,
        total: units.reduce((sum, u) => sum + u.exercises.length, 0),
      },
    });
  }
  return (
    <article className="lesson-screen">
      <h2 className="lesson-title">{unit.title}</h2>
      <PracticeLayout
        lang={lang}
        stage={unit.id + ':' + step}
        title={step === unit.exercises.length ? m.unitDone : m.exerciseTitle}
        reference={
          unit.items.length > 0 && (
            <ul className="study-list">
              {unit.items.map((i) => (
                <li key={i.id}>
                  <b lang="ja">{i.japanese}</b> {i.reading} · {i.meaning}
                </li>
              ))}
            </ul>
          )
        }
      >
        <PracticeProgress
          label={m.answered}
          value={Math.max(0, step)}
          total={unit.exercises.length}
        />
        {step === -1 ? (
          <button className="button-primary" data-testid="start" onClick={() => setStep(0)}>
            {m.start}
          </button>
        ) : step === unit.exercises.length ? (
          <button className="button-primary" data-testid="next-unit" onClick={advance}>
            {m.next}
          </button>
        ) : (
          <Question
            key={unit.exercises[step].id}
            ex={unit.exercises[step]}
            lang={lang}
            next={(correct) => {
              if (correct) setScore(score + 1);
              setStep(step + 1);
            }}
          />
        )}
      </PracticeLayout>
    </article>
  );
}

export function TrialLesson({ lang }: { lang: Language }) {
  const { pathname, state, search } = useLocation(),
    m = messages[lang];
  const read = useCallback(
    (signal: AbortSignal) => http<{ units: Unit[] }>('/trial/content?lang=' + lang, { signal }),
    [lang],
  );
  const features = {
    today: m.navToday,
    path: m.navPath,
    review: m.review,
    progress: m.navProgress,
  };
  if (pathname === '/trial/lesson')
    return (
      <Load lang={lang} read={read}>
        {(data) => <LessonRun units={data.units} lang={lang} />}
      </Load>
    );
  const feature = new URLSearchParams(search).get('feature') as keyof typeof features | null;
  const destination = feature
    ? '?from=' + encodeURIComponent(feature === 'review' ? '/today' : '/' + feature)
    : '';
  const accountLinks = (
    <>
      <Link state={{ fromTrial: true }} to={'/register' + destination}>
        {m.actionRegister}
      </Link>
      <Link state={{ fromTrial: true }} to={'/login' + destination}>
        {m.actionSignIn}
      </Link>
    </>
  );
  if (pathname === '/trial/account-required')
    return (
      <>
        <p>{features[new URLSearchParams(search).get('feature') as keyof typeof features]}</p>
        <nav>
          {accountLinks}
          <Link to="/trial">{m.actionBack}</Link>
        </nav>
      </>
    );
  return (
    <>
      {pathname === '/trial/finished' && state?.total !== undefined && (
        <p>
          {state.score} / {state.total}
        </p>
      )}
      <nav className="entry-actions">
        <Link className="button-primary" to="/trial/lesson">
          {m.lesson}
        </Link>
        <Link className="button-secondary" to="/trial/placement">
          {m.placementTitle}
        </Link>
        {accountLinks}
      </nav>
      <nav>
        {Object.entries(features).map(([key, label]) => (
          <Link key={key} to={'/trial/account-required?feature=' + key}>
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}
