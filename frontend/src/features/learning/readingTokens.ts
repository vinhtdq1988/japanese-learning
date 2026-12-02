const han = /[\p{Script=Han}々]/u;
const groups = /([\p{Script=Han}々]+)/u;
const numberedGroups = /((?:[0-9０-９]+(?:[,，][0-9０-９]{3})*|[\p{Script=Han}々])+)/u;
const breaks = /([\s。、，！？!?；;：:「」『』（）()【】※〜～~・]+)/u;
const segmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter('ja', { granularity: 'word' })
  : null;

export type ReadingToken = { text: string; term?: true; reading?: string };

function kana(text: string) {
  return text.normalize('NFKC').replace(/[ァ-ヶ]/g, (char) =>
    String.fromCharCode(char.charCodeAt(0) - 0x60),
  );
}

function dictionaryTokens(text: string): ReadingToken[] {
  const words = segmenter
    ? Array.from(segmenter.segment(text), ({ segment }) => segment)
    : text.split(groups).filter(Boolean);
  return words.map((word) => (han.test(word) ? { text: word, term: true } : { text: word }));
}

function alignParts(parts: string[], reading: string) {
  // Kana in the source anchors the readings of the intervening kanji groups.
  const pattern = parts.map((part) =>
    han.test(part)
      ? `([ぁ-ゖー]{1,${8 * Array.from(part).length}}?)`
      : kana(part).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
  );
  const match = new RegExp(`^${pattern.join('')}$`, 'u').exec(reading);
  if (!match) return;

  let group = 0;
  return parts.flatMap((part): ReadingToken[] => {
    if (!part) return [];
    if (!han.test(part)) return [{ text: part }];
    return [{ text: part, term: true, reading: match[++group] }];
  });
}

function alignPhrase(text: string, reading?: string): ReadingToken[] {
  if (!han.test(text)) return text ? [{ text }] : [];
  if (!reading) return dictionaryTokens(text);

  const normalized = kana(reading);
  return alignParts(text.split(groups), normalized)
    ?? alignParts(text.split(numberedGroups), normalized)
    ?? dictionaryTokens(text);
}

function alignLine(line: string, reading?: string): ReadingToken[] {
  const phrases = line.split(breaks);
  const readings = reading?.replace(/^[【※]|】$/gu, '').split(breaks);
  const first = /^[【※]/u.test(line) ? 2 : 0;
  const last = /】$/u.test(line) ? phrases.length - 2 : phrases.length;
  const sameBreaks = readings?.length === last - first && phrases.slice(first, last).every(
    (phrase, index) => index % 2 === 0 || kana(phrase).trim() === kana(readings[index]).trim(),
  );
  return phrases.flatMap((phrase, index) =>
    index % 2 === 0
      ? alignPhrase(phrase, sameBreaks ? readings[index - first] : undefined)
      : [{ text: phrase }],
  );
}

export function readingTokens(japanese: string, reading: string | null): ReadingToken[] {
  const lines = japanese.split(/(\r?\n)/u);
  const readings = reading?.split(/\r?\n/u);
  return lines.flatMap((line, index) =>
    index % 2 === 0
      ? alignLine(line, readings?.length === (lines.length + 1) / 2 ? readings[index / 2] : undefined)
      : [{ text: line }],
  );
}
