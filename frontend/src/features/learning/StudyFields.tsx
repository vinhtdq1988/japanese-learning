import { goals, levels, skills, type StudyDefaults, type StudySettings } from './study';
import { messages, type Language } from '../../ui/messages';

export function StudyFields({
  value,
  save,
  defaults,
  lang,
  onboarding = false,
}: {
  value: StudySettings;
  save: (value: StudySettings) => void;
  defaults: StudyDefaults;
  lang: Language;
  onboarding?: boolean;
}) {
  const m = messages[lang];
  const practice = (skill: string) => skill === 'reading' || skill === 'writing';
  const minutes = value.dailyMinutes ?? 0;
  const selected = value.skills ?? [];
  return (
    <>
      <label>
        {m.currentLevel}
        <select
          name="currentLevel"
          value={value.currentLevel ?? ''}
          onChange={(e) =>
            save({ ...value, currentLevel: e.target.value, placementResultId: null })
          }
        >
          <option value="" disabled>
            {m.choose}
          </option>
          <option value="none">{m.beginner}</option>
          {levels.map((level) => (
            <option key={level}>{level}</option>
          ))}
        </select>
      </label>
      <label>
        {m.goal}
        <select
          name="goalType"
          value={value.goalType ?? ''}
          onChange={(e) =>
            save({
              ...value,
              goalType: e.target.value,
              targetLevel: e.target.value === 'jlpt' ? value.targetLevel : null,
            })
          }
        >
          <option value="" disabled>
            {m.choose}
          </option>
          {goals.map((goal) => (
            <option key={goal} value={goal}>
              {m[goal as 'daily_conversation' | 'jlpt' | 'work']}
            </option>
          ))}
        </select>
      </label>
      {value.goalType === 'jlpt' && (
        <label>
          {m.targetLevel}
          <select
            name="targetLevel"
            value={value.targetLevel ?? ''}
            onChange={(e) => save({ ...value, targetLevel: e.target.value })}
          >
            <option value="" disabled>
              {m.choose}
            </option>
            {levels.map((level) => (
              <option key={level}>{level}</option>
            ))}
          </select>
        </label>
      )}
      <label>
        {m.targetDate}
        <input
          name="targetDate"
          type="date"
          value={value.targetDate ?? ''}
          onChange={(e) => save({ ...value, targetDate: e.target.value || null })}
        />
      </label>
      <label>
        {m.dailyMinutes}
        <select
          name="dailyMinutes"
          value={minutes || ''}
          onChange={(e) => {
            const dailyMinutes = Number(e.target.value);
            save({
              ...value,
              dailyMinutes,
              skills:
                onboarding || !selected.length
                  ? (defaults.items.find((row) => row.dailyMinutes === dailyMinutes)?.skills ?? [])
                  : selected,
            });
          }}
        >
          <option value="" disabled>
            {m.choose}
          </option>
          {defaults.items.map((row) => (
            <option key={row.dailyMinutes} value={row.dailyMinutes}>
              {row.dailyMinutes} {m.minutes}
            </option>
          ))}
        </select>
      </label>
      <fieldset>
        <legend>{m.skills}</legend>
        {skills.map((skill) => (
          <label key={skill}>
            <input
              name="skills"
              type="checkbox"
              value={skill}
              checked={selected.includes(skill)}
              disabled={
                !selected.includes(skill) &&
                practice(skill) &&
                minutes < defaults.practiceMinDailyMinutes
              }
              onChange={(e) =>
                save({
                  ...value,
                  skills: e.target.checked
                    ? [...selected, skill]
                    : selected.filter((s) => s !== skill),
                })
              }
            />
            {m[skill as 'vocabulary' | 'grammar' | 'kanji' | 'reading' | 'writing']}
          </label>
        ))}
      </fieldset>
      {!onboarding && (
        <label>
          {m.priority}
          <select
            name="prioritizedSkill"
            value={value.prioritizedSkill ?? ''}
            onChange={(e) => save({ ...value, prioritizedSkill: e.target.value || null })}
          >
            <option value="">{m.noPriority}</option>
            {selected.map((skill) => (
              <option key={skill} value={skill}>
                {m[skill as 'vocabulary' | 'grammar' | 'kanji' | 'reading' | 'writing']}
              </option>
            ))}
          </select>
        </label>
      )}
    </>
  );
}

export function SummaryView({
  summary,
  lang,
}: {
  summary: { correct: number; total: number; minutesSpent: number; dayCompleted: boolean };
  lang: Language;
}) {
  const m = messages[lang];
  return (
    <div className="study-summary">
      <p>
        {summary.correct} / {summary.total}
      </p>
      <p>
        {summary.minutesSpent} {m.minutes}
      </p>
      {summary.dayCompleted && <p>{m.dayDone}</p>}
    </div>
  );
}
