import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { messages, type Language } from './messages';

export function PracticeProgress({
  label,
  value,
  total,
  children,
}: {
  label: string;
  value: number;
  total: number;
  children?: ReactNode;
}) {
  return (
    <div className="practice-progress">
      <div className="practice-progress-label">
        <span>{label}</span>
        {children ?? (
          <span>
            {value} / {total}
          </span>
        )}
      </div>
      {total > 0 && <progress value={value} max={total} aria-label={label} />}
    </div>
  );
}

export function PracticeLayout({
  lang,
  stage,
  title,
  heading: screenTitle,
  intro,
  children,
  reference,
}: {
  lang: Language;
  stage: string;
  title: string;
  heading?: string;
  intro?: ReactNode;
  children: ReactNode;
  reference?: ReactNode;
}) {
  const m = messages[lang];
  const [referenceOpen, setReferenceOpen] = useState(false);
  const referenceId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const previousStage = useRef(stage);

  useEffect(() => {
    if (previousStage.current !== stage) {
      heading.current?.focus();
      previousStage.current = stage;
    }
  }, [stage]);

  return (
    <section
      className={
        reference ? 'practice-card practice-layout has-reference' : 'practice-card practice-layout'
      }
    >
      <header className="practice-intro">
        {screenTitle && <h2 className="lesson-title">{screenTitle}</h2>}
        <h3 ref={heading} tabIndex={-1}>
          {title}
        </h3>
        {intro}
      </header>
      {reference && (
        <aside className="practice-reference" aria-label={m.lessonReference}>
          <h3 className="reference-heading">{m.lessonReference}</h3>
          <button
            type="button"
            className="reference-toggle"
            aria-expanded={referenceOpen}
            aria-controls={referenceId}
            onClick={() => setReferenceOpen(!referenceOpen)}
          >
            {m.lessonReference}
          </button>
          <div id={referenceId} className="reference-content" data-open={referenceOpen}>
            {reference}
          </div>
        </aside>
      )}
      <div className="practice-body">{children}</div>
    </section>
  );
}
