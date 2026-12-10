import { useState, type FormEvent } from 'react';
import { useSession } from '../../app/SessionProvider';
import { RequestState } from '../../ui/RequestState';
import { messages, type Language } from '../../ui/messages';
import { ReadingPassage } from './ReadingPassage';
import { useMutation } from './study';

export type Answer = number | string | [string, string][];
export type Exercise = { id: string; prompt: string } & (
  | { type: 'multiple_choice'; payload: { choices: string[] } }
  | { type: 'matching'; payload: { left: string[]; right: string[] } }
  | { type: 'fill_blank'; payload: { hint?: string } }
);
export interface SnapshotItem {
  id: string;
  kind: string;
  japanese: string;
  reading: string | null;
  meaning: string;
  explanation?: string;
  examples?: { ja: string; reading: string | null; translation: string }[];
  kanji?: {
    onReadings: string[];
    kunReadings: string[];
    strokeCount: number;
    components?: string;
  };
}

export function ExerciseForm({
  exercise,
  lang,
  disabled,
  submit,
  promptId,
}: {
  exercise: Exercise;
  lang: Language;
  disabled: boolean;
  submit: (answer: Answer) => void;
  promptId?: string;
}) {
  const m = messages[lang];
  const hint = exercise.type === 'fill_blank' ? exercise.payload.hint : undefined;
  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (exercise.type === 'multiple_choice') submit(Number(data.get('choice')));
    else if (exercise.type === 'matching')
      submit(exercise.payload.left.map((left, i) => [left, String(data.get('pair-' + i))]));
    else submit(String(data.get('answer')));
  }
  return (
    <form className="exercise-form" onSubmit={send}>
      <fieldset className="exercise-fields" disabled={disabled} aria-labelledby={promptId}>
        {!promptId && <legend>{exercise.prompt}</legend>}
        {exercise.type === 'multiple_choice' &&
          exercise.payload.choices.map((choice, i) => (
            <label className="exercise-choice" key={i}>
              <input type="radio" name="choice" value={i} required />
              <span>{choice}</span>
            </label>
          ))}
        {exercise.type === 'matching' &&
          exercise.payload.left.map((left, i) => (
            <label className="exercise-input" key={i}>
              {left}
              <select name={'pair-' + i} data-testid="match-choice" defaultValue="" required>
                <option value="" disabled>
                  {m.choose}
                </option>
                {exercise.payload.right.map((right, j) => (
                  <option key={j} value={right}>
                    {right}
                  </option>
                ))}
              </select>
            </label>
          ))}
        {exercise.type === 'fill_blank' && (
          <>
            {hint && !/^\s*よみ\s*[:：]/u.test(hint) && <p className="exercise-hint">{hint}</p>}
            <label className="exercise-input">
              {m.answer}
              <input data-testid="fill-answer" name="answer" required />
            </label>
          </>
        )}
        <div className="exercise-actions">
          <button className="button-primary" data-testid="send-answer">
            {m.check}
          </button>
        </div>
      </fieldset>
    </form>
  );
}

export interface LookupResult {
  words: { term: string; reading: string | null; meaning: string }[];
  kanji: {
    char: string;
    meaning: string;
    onReadings: string[];
    kunReadings: string[];
  }[];
}
export function SnapshotContent({ items, lang }: { items: SnapshotItem[]; lang: Language }) {
  const { request } = useSession();
  const m = messages[lang];
  const [lookup, setLookup] = useState<LookupResult>();
  const search = useMutation(lang);
  return (
    <>
      <ul className="study-list">
        {items.map((item) => (
          <li key={item.id}>
            {item.kind === 'reading' ? (
              <ReadingPassage item={item} lang={lang} />
            ) : (
              <>
                <b lang="ja">{item.japanese}</b> {item.reading} · {item.meaning}
                {item.explanation && <p>{item.explanation}</p>}
              </>
            )}
            {item.kanji && (
              <p lang="ja">{[...item.kanji.onReadings, ...item.kanji.kunReadings].join(' · ')}</p>
            )}
            {item.examples?.map((example, i) => (
              <p key={i}>
                <span lang="ja">
                  {example.ja} {example.reading}
                </span>{' '}
                · {example.translation}
              </p>
            ))}
            {item.kind === 'kanji' && <KanjiMaster item={item} lang={lang} />}
          </li>
        ))}
      </ul>
      <details>
        <summary>{m.lookup}</summary>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const terms = String(new FormData(event.currentTarget).get('terms')).trim();
            if (!terms) return;
            setLookup(undefined);
            void search.run(async (signal) => {
              setLookup(
                await request<LookupResult>('/lookup?' + new URLSearchParams({ terms }), {
                  signal,
                }),
              );
            });
          }}
        >
          <label>
            {m.lookup}
            <input name="terms" required />
          </label>
          <button disabled={search.busy}>{m.lookup}</button>
        </form>
        {search.busy && <RequestState language={lang} state="submitting" />}
        {search.error && <p role="alert">{search.error}</p>}
        {lookup && (
          <div aria-live="polite">
            {!lookup.words.length && !lookup.kanji.length && <p>{m.noLookup}</p>}
            {lookup.words.map((word) => (
              <p key={word.term}>
                <b lang="ja">{word.term}</b> {word.reading} · {word.meaning}
              </p>
            ))}
            {lookup.kanji.map((kanji) => (
              <p key={kanji.char}>
                <b lang="ja">{kanji.char}</b>{' '}
                {[...kanji.onReadings, ...kanji.kunReadings].join(' · ')} · {kanji.meaning}
              </p>
            ))}
          </div>
        )}
      </details>
    </>
  );
}

function KanjiMaster({ item, lang }: { item: SnapshotItem; lang: Language }) {
  const { request } = useSession();
  const m = messages[lang];
  const [mastered, setMastered] = useState<boolean>();
  const change = useMutation(lang);
  function update(value: boolean) {
    void change.run(async (signal) => {
      const result = await request<{ mastered: boolean }>('/path/items/' + item.id + '/master', {
        method: 'PUT',
        body: { mastered: value },
        signal,
      });
      setMastered(result.mastered);
    });
  }
  return (
    <div className="study-actions">
      {mastered !== true && (
        <button disabled={change.busy} onClick={() => update(true)}>
          {m.markMastered}
        </button>
      )}
      {mastered !== false && (
        <button disabled={change.busy} onClick={() => update(false)}>
          {m.unmarkMastered}
        </button>
      )}
      {change.error && <p role="alert">{change.error}</p>}
    </div>
  );
}
