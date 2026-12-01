import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSession } from '../../app/SessionProvider';
import { Load } from '../../ui/Load';
import { RequestState } from '../../ui/RequestState';
import { messages, type Language } from '../../ui/messages';
import { levels, skills, useMutation } from './study';

interface PathData {
  id: string;
  totalUnits: number;
  completedUnits: number;
  itemsTotal: number;
  message: string | null;
  items: {
    unitId: string;
    title: string;
    level: string;
    kind: string;
    estMinutes: number;
    status: 'pending' | 'in_progress' | 'completed' | 'mastered';
  }[];
}
const pageSize = 20;
const filters = {
  kind: skills,
  level: levels.slice(0, 3),
  status: ['pending', 'in_progress', 'completed', 'mastered'],
};
export function Path({ lang }: { lang: Language }) {
  const { request } = useSession();
  const m = messages[lang];
  const mutation = useMutation(lang);
  const [filter, setFilter] = useState({ kind: '', level: '', status: '' });
  const [offset, setOffset] = useState(0);
  const [revision, refresh] = useState(0);
  const params = new URLSearchParams({ limit: String(pageSize), offset: String(offset) });
  for (const [key, value] of Object.entries(filter)) if (value) params.set(key, value);
  const query = params.toString();
  const read = useCallback(
    (signal: AbortSignal) => request<PathData>('/path?' + query, { signal }),
    [query, request],
  );
  return (
    <>
      <Link to="/path/adjust">{m.planAdjustTitle}</Link>
      <div className="study-actions">
        {(Object.keys(filters) as (keyof typeof filters)[]).map((key) => (
          <label key={key}>
            {key === 'kind' ? m.skills : m[key]}
            <select
              name={key}
              value={filter[key]}
              onChange={(e) => {
                setFilter({ ...filter, [key]: e.target.value });
                setOffset(0);
              }}
            >
              <option value="">{m.all}</option>
              {filters[key].map((value) => (
                <option key={value} value={value}>
                  {key === 'level'
                    ? value
                    : m[
                        value as
                          | 'vocabulary'
                          | 'grammar'
                          | 'kanji'
                          | 'reading'
                          | 'writing'
                          | 'pending'
                          | 'in_progress'
                          | 'completed'
                          | 'mastered'
                      ]}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <Load key={query + ':' + revision} read={read} lang={lang} back="/today">
        {(data) => (
          <section data-testid="path" data-id={data.id}>
            <p>
              {data.completedUnits} / {data.totalUnits} {m.lessonsCompleted}
            </p>
            {data.message && <p>{data.message}</p>}
            {!data.items.length && (
              <RequestState
                language={lang}
                state="empty"
                next={
                  <button
                    onClick={() => {
                      setFilter({ kind: '', level: '', status: '' });
                      setOffset(0);
                    }}
                  >
                    {m.all}
                  </button>
                }
              />
            )}
            <ul className="study-list">
              {data.items.map((unit) => (
                <li
                  key={unit.unitId}
                  data-testid="path-unit"
                  data-id={unit.unitId}
                  data-status={unit.status}
                >
                  <h2>{unit.title}</h2>
                  <p>
                    {unit.level} · {unit.estMinutes} {m.minutes} · {m[unit.status]}
                  </p>
                  <button
                    disabled={mutation.busy}
                    onClick={() =>
                      void mutation.run(async (signal) => {
                        await request('/path/units/' + unit.unitId + '/master', {
                          method: 'PUT',
                          body: { mastered: unit.status !== 'mastered' },
                          signal,
                        });
                        refresh((n) => n + 1);
                      })
                    }
                  >
                    {unit.status === 'mastered' ? m.unmarkMastered : m.markMastered}
                  </button>
                </li>
              ))}
            </ul>
            <div className="study-actions">
              <button disabled={!offset} onClick={() => setOffset(Math.max(0, offset - pageSize))}>
                {m.previous}
              </button>
              <button
                disabled={offset + pageSize >= data.itemsTotal}
                onClick={() => setOffset(offset + pageSize)}
              >
                {m.nextPage}
              </button>
            </div>
          </section>
        )}
      </Load>
      {mutation.busy && <RequestState language={lang} state="submitting" />}
      {mutation.error && <p role="alert">{mutation.error}</p>}
    </>
  );
}
