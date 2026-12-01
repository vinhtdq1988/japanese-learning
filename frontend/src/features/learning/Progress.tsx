import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useSession } from '../../app/SessionProvider';
import { Load } from '../../ui/Load';
import { RequestState } from '../../ui/RequestState';
import { messages, type Language } from '../../ui/messages';

interface ProgressData {
  isEmpty: boolean;
  totalMinutes: number;
  lessonsCompleted: number;
  reviewAccuracy: number | null;
  currentStreakDays: number;
  goal: { completionRatio: number; onTrack: boolean | null; targetDate: string | null };
}

export function Progress({ lang }: { lang: Language }) {
  const { request } = useSession();
  const m = messages[lang];
  const percent = new Intl.NumberFormat(lang, { style: 'percent', maximumFractionDigits: 1 });
  const read = useCallback(
    (signal: AbortSignal) => request<ProgressData>('/progress', { signal }),
    [request],
  );
  return (
    <Load read={read} lang={lang} back="/today">
      {(data) =>
        data.isEmpty ? (
          <RequestState
            language={lang}
            state="empty"
            next={<Link to="/today">{m.navToday}</Link>}
          />
        ) : (
          <dl className="study-stats" data-testid="progress" data-lessons={data.lessonsCompleted}>
            <dt>{m.totalMinutes}</dt>
            <dd>{data.totalMinutes}</dd>
            <dt>{m.lessonsCompleted}</dt>
            <dd>{data.lessonsCompleted}</dd>
            <dt>{m.reviewAccuracy}</dt>
            <dd>{data.reviewAccuracy === null ? '—' : percent.format(data.reviewAccuracy)}</dd>
            <dt>{m.streak}</dt>
            <dd>
              {data.currentStreakDays} {m.days}
            </dd>
            <dt>{m.goal}</dt>
            <dd>
              {percent.format(data.goal.completionRatio)} {data.goal.targetDate}{' '}
              {data.goal.onTrack === null ? '' : data.goal.onTrack ? m.onTrack : m.behind}
            </dd>
          </dl>
        )
      }
    </Load>
  );
}
