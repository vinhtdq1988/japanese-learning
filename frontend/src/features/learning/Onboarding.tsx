import { useCallback, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSession } from '../../app/SessionProvider';
import { Load } from '../../ui/Load';
import { RequestState } from '../../ui/RequestState';
import { messages, type Language } from '../../ui/messages';
import { ownedAnswers, Placement, type Result } from '../trial/Placement';
import { StudyFields } from './StudyFields';
import { useMutation, type StudyDefaults, type StudySettings } from './study';

interface Draft {
  state: 'not_started' | 'in_progress' | 'completed';
  draft: StudySettings;
  carriedPlacement?: Result;
}

export function Onboarding({
  lang,
  from,
  placement,
}: {
  lang: Language;
  from: string | null;
  placement: boolean;
}) {
  const { me, request } = useSession();
  const read = useCallback(
    async (signal: AbortSignal) => {
      const [initial, defaults] = await Promise.all([
        request<Draft>('/onboarding', { signal }),
        request<StudyDefaults>('/study-defaults', { signal }),
      ]);
      let data = initial;
      const pending = JSON.parse(sessionStorage.getItem(ownedAnswers) ?? 'null');
      if (pending?.owner === me?.id && pending) {
        if (!data.carriedPlacement) {
          await request<Result>('/placement/submit', {
            method: 'POST',
            body: pending.body,
            signal,
          });
          data = await request<Draft>('/onboarding', { signal });
        }
        signal.throwIfAborted();
        sessionStorage.removeItem(ownedAnswers);
      }
      return { data, defaults };
    },
    [me?.id, request],
  );
  return (
    <Load read={read} lang={lang}>
      {({ data, defaults }) => (
        <Setup data={data} defaults={defaults} from={from} placement={placement} lang={lang} />
      )}
    </Load>
  );
}

function Setup({
  data,
  defaults,
  from,
  placement,
  lang,
}: {
  data: Draft;
  defaults: StudyDefaults;
  from: string | null;
  placement: boolean;
  lang: Language;
}) {
  const { me, request } = useSession();
  const navigate = useNavigate();
  const go = (path: string) => path + (from ? '?from=' + encodeURIComponent(from) : '');
  const [state, setState] = useState(data.state);
  const [value, setValue] = useState<StudySettings>({
    currentLevel: 'none',
    goalType: 'daily_conversation',
    dailyMinutes: defaults.items[0]?.dailyMinutes,
    skills: defaults.items[0]?.skills,
    ...data.draft,
  });
  const [skipped, setSkipped] = useState(false);
  const m = messages[lang];
  const mutation = useMutation(lang);
  async function save(input: StudySettings, signal: AbortSignal) {
    const saved = await request<Draft>('/onboarding', { method: 'PUT', body: input, signal });
    setState(saved.state);
    setValue(saved.draft);
  }
  function apply(result: Result) {
    if (result.id)
      void mutation.run(async (signal) => {
        await save(
          { ...value, currentLevel: result.estimatedLevel, placementResultId: result.id },
          signal,
        );
        if (placement) navigate(go('/onboarding'), { replace: true });
      });
  }
  if (placement)
    return (
      <>
        <Placement
          lang={lang}
          useResult={apply}
          submit={(body, signal) =>
            request<Result>('/placement/submit', { method: 'POST', body, signal })
          }
        />
        <Link to={go('/onboarding')}>{m.skipPlacement}</Link>
        {mutation.busy && <RequestState language={lang} state="submitting" />}
        {mutation.error && <p role="alert">{mutation.error}</p>}
      </>
    );
  return (
    <section>
      <h2>{me?.email}</h2>
      <p data-testid="draft-state" data-state={state}>
        {state === 'not_started' ? m.draftNew : m.draftSaved}
      </p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void mutation.run(async (signal) => {
            if (
              !value.currentLevel ||
              !value.goalType ||
              !value.dailyMinutes ||
              !value.skills?.length ||
              (value.goalType === 'jlpt' && !value.targetLevel)
            ) {
              mutation.setError(m.requiredStudy);
              return;
            }
            await request('/onboarding/complete', { method: 'POST', body: value, signal });
            await request('/me', { signal });
          });
        }}
      >
        <fieldset disabled={mutation.busy}>
          {data.carriedPlacement && (
            <p data-testid="carried" data-id={data.carriedPlacement.id}>
              {m.estimate} · {data.carriedPlacement.estimatedLevel}
            </p>
          )}
          {!skipped && data.carriedPlacement && !value.placementResultId && (
            <button
              type="button"
              data-testid="apply-placement"
              onClick={() => apply(data.carriedPlacement!)}
            >
              {m.usePlacement}
            </button>
          )}
          <div className="study-actions">
            <button
              type="button"
              data-testid="take-placement"
              onClick={() =>
                void mutation.run(async (signal) => {
                  await save(value, signal);
                  navigate(go('/placement'));
                })
              }
            >
              {m.takePlacement}
            </button>
            {!skipped && (
              <button
                type="button"
                onClick={() =>
                  void mutation.run(async (signal) => {
                    await save({ ...value, placementResultId: null }, signal);
                    setSkipped(true);
                  })
                }
              >
                {m.skipPlacement}
              </button>
            )}
          </div>
          <StudyFields value={value} save={setValue} defaults={defaults} lang={lang} onboarding />
          <label>
            {m.timezone}
            <input
              name="timezone"
              value={value.timezone ?? me?.profile.timezone ?? ''}
              onChange={(e) => setValue({ ...value, timezone: e.target.value || undefined })}
            />
          </label>
          <div className="study-actions">
            <button
              type="button"
              data-testid="save-draft"
              onClick={() => void mutation.run((signal) => save(value, signal))}
            >
              {m.save}
            </button>
            <button data-testid="finish-onboarding">{m.finish}</button>
          </div>
        </fieldset>
      </form>
      {mutation.busy && <RequestState language={lang} state="submitting" />}
      {mutation.error && <p role="alert">{mutation.error}</p>}
    </section>
  );
}
