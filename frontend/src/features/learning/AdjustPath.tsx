import { useCallback, useState } from 'react';
import { useSession } from '../../app/SessionProvider';
import type { Me } from '../../app/session';
import { Load } from '../../ui/Load';
import { RequestState } from '../../ui/RequestState';
import { messages, type Language } from '../../ui/messages';
import type { Result } from '../trial/Placement';
import { StudyFields } from './StudyFields';
import { useMutation, type StudyDefaults, type StudySettings } from './study';

export function AdjustPath({ lang }: { lang: Language }) {
  const { request } = useSession();
  const read = useCallback(
    async (signal: AbortSignal) => {
      const [defaults, onboarding] = await Promise.all([
        request<StudyDefaults>('/study-defaults', { signal }),
        request<{ carriedPlacement?: Result }>('/onboarding', { signal }),
      ]);
      return { defaults, placement: onboarding.carriedPlacement };
    },
    [request],
  );
  return (
    <Load read={read} lang={lang} back="/path">
      {(data) => <Settings {...data} lang={lang} />}
    </Load>
  );
}

function Settings({
  defaults,
  placement,
  lang,
}: {
  defaults: StudyDefaults;
  placement?: Result;
  lang: Language;
}) {
  const { me, request } = useSession();
  const [value, setValue] = useState<StudySettings>(me!.profile);
  const [saved, setSaved] = useState(false);
  const [rebuildPlacement, setRebuildPlacement] = useState(false);
  const m = messages[lang];
  const mutation = useMutation(lang);
  function change(action: (signal: AbortSignal) => Promise<unknown>) {
    void mutation.run(async (signal) => {
      setSaved(false);
      await action(signal);
      const updated = await request<Me>('/me', { signal });
      setValue(updated.profile);
      setSaved(true);
    });
  }
  const paused = me?.profile.paused;
  return (
    <>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const {
            currentLevel,
            goalType,
            targetLevel,
            targetDate,
            dailyMinutes,
            skills,
            prioritizedSkill,
          } = value;
          if (
            !goalType ||
            !dailyMinutes ||
            !skills?.length ||
            (goalType === 'jlpt' && !targetLevel)
          ) {
            mutation.setError(m.requiredStudy);
            return;
          }
          const previous = me!.profile;
          const next = {
            currentLevel,
            goalType,
            targetLevel: targetLevel ?? undefined,
            targetDate,
            dailyMinutes,
            skills,
            prioritizedSkill:
              prioritizedSkill && !skills.includes(prioritizedSkill) ? null : prioritizedSkill,
          };
          const body = Object.fromEntries(
            Object.entries(next).filter(
              ([key, entry]) =>
                entry !== undefined &&
                JSON.stringify(entry) !== JSON.stringify(previous[key as keyof StudySettings]),
            ),
          );
          change((signal) => request('/me', { method: 'PATCH', body, signal }));
        }}
      >
        <fieldset disabled={mutation.busy}>
          <StudyFields
            value={value}
            defaults={defaults}
            lang={lang}
            save={(input) => {
              setSaved(false);
              setValue(input);
            }}
          />
          <button data-testid="save-path">{m.save}</button>
        </fieldset>
      </form>
      <section className="study-actions">
        <button
          disabled={mutation.busy}
          data-testid={paused ? 'resume-path' : 'pause-path'}
          onClick={() =>
            change((signal) =>
              request(paused ? '/path/resume' : '/path/pause', { method: 'POST', signal }),
            )
          }
        >
          {paused ? m.resume : m.pause}
        </button>
        {placement?.id && (
          <label>
            <input
              type="checkbox"
              checked={rebuildPlacement}
              onChange={(e) => setRebuildPlacement(e.target.checked)}
            />
            {m.usePlacement} · {placement.estimatedLevel}
          </label>
        )}
        <button
          disabled={mutation.busy}
          data-testid="rebuild-path"
          onClick={() =>
            change((signal) =>
              request('/path/rebuild', {
                method: 'POST',
                signal,
                body:
                  rebuildPlacement && placement?.id
                    ? { usePlacementResultId: placement.id }
                    : undefined,
              }),
            )
          }
        >
          {m.rebuild}
        </button>
      </section>
      {mutation.busy && <RequestState language={lang} state="submitting" />}
      {mutation.error && <p role="alert">{mutation.error}</p>}
      {saved && (
        <p role="status" data-testid="path-saved">
          {m.saved}
        </p>
      )}
    </>
  );
}
