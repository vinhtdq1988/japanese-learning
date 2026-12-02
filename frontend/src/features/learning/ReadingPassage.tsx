import { useId, useMemo, useState } from 'react';
import { useSession } from '../../app/SessionProvider';
import { messages, type Language } from '../../ui/messages';
import type { LookupResult, SnapshotItem } from './Exercises';
import { readingTokens, type ReadingToken } from './readingTokens';
import { useMutation } from './study';

function ReadingWord({ token, lang }: { token: ReadingToken; lang: Language }) {
  const { request } = useSession();
  const m = messages[lang];
  const id = useId();
  const lookup = useMutation(lang);
  const [result, setResult] = useState<LookupResult>();
  const reading = token.reading ?? result?.words.find((word) => word.term === token.text)?.reading;
  const kanji = result?.kanji.filter((entry) => entry.onReadings.length || entry.kunReadings.length);

  function loadReading() {
    if (token.reading || result) return;
    const terms = token.text.length <= 20 ? token.text : [...new Set(token.text)].slice(0, 60).join(',');
    void lookup.run(async (signal) => {
      setResult(await request<LookupResult>('/lookup?' + new URLSearchParams({ terms }), { signal }));
    });
  }

  return (
    <>
      <button type="button" className="reading-word" popoverTarget={id} onClick={loadReading}>
        {token.text}
      </button>
      <span id={id} popover="auto" className="reading-popover" aria-live="polite">
        {reading ? (
          <span lang="ja">{reading}</span>
        ) : lookup.error ? (
          <span lang={lang}>{lookup.error}</span>
        ) : kanji?.length ? (
          kanji.map((entry) => (
            <span className="reading-popover-line" lang="ja" key={entry.char}>
              {entry.char}　{[...entry.onReadings, ...entry.kunReadings].join(' · ')}
            </span>
          ))
        ) : (
          <span lang={lang}>{result ? m.noLookup : m.stateLoading}</span>
        )}
      </span>
    </>
  );
}

export function ReadingPassage({ item, lang }: { item: SnapshotItem; lang: Language }) {
  const m = messages[lang];
  const translationId = useId();
  const [translationVisible, setTranslationVisible] = useState(false);
  const tokens = useMemo(() => readingTokens(item.japanese, item.reading), [item.japanese, item.reading]);

  return (
    <>
      <p lang="ja" className="reading-passage">
        {tokens.map((token, index) =>
          token.term ? <ReadingWord key={index} token={token} lang={lang} /> : token.text,
        )}
      </p>
      <button
        type="button"
        aria-expanded={translationVisible}
        aria-controls={translationId}
        onClick={() => setTranslationVisible(!translationVisible)}
      >
        {translationVisible ? m.hideTranslation : m.showTranslation}
      </button>
      <div id={translationId} hidden={!translationVisible} lang={lang}>
        <p>{item.meaning}</p>
        {item.explanation && <p>{item.explanation}</p>}
      </div>
    </>
  );
}
