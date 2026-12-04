import { useCallback, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSession } from "../../app/SessionProvider";
import { ApiError } from "../../api/http";
import { Load } from "../../ui/Load";
import { RequestState } from "../../ui/RequestState";
import { messages, type Language } from "../../ui/messages";
import { SummaryView } from "./StudyFields";
import { useMutation, type Summary } from "./study";

interface PlanItem {
  id: string;
  type: "new_unit" | "review_batch";
  title: string;
  estMinutes: number;
  status: "pending" | "in_progress" | "completed";
  itemCount: number | null;
  masterableUnitId?: string;
}
interface DailyPlan {
  id: string;
  localDate: string;
  budgetMinutes: number;
  estimatedMinutes: number;
  items: PlanItem[];
  summary?: Summary;
  notice?: string | null;
  encouragement?: { message: string };
  suggestedExtra?: { id: string; title: string; estMinutes: number };
}

export function Today({ lang }: { lang: Language }) {
  const { request } = useSession();
  const navigate = useNavigate();
  const m = messages[lang];
  const extra = useMutation(lang);
  const mastery = useMutation(lang);
  const [revision, refresh] = useState(0);
  const read = useCallback(
    (signal: AbortSignal) => request<DailyPlan>("/today", { signal }),
    [request],
  );
  return (
    <Load
      key={revision}
      read={read}
      lang={lang}
      renderError={(error) => {
        if (!(error instanceof ApiError)) return;
        if (error.code === "PATH_PAUSED")
          return (
            <section>
              <p>{m.pathPaused}</p>
              <Link to="/path/adjust">{m.planAdjustTitle}</Link>
            </section>
          );
        if (error.status === 404)
          return (
            <RequestState
              language={lang}
              state="empty"
              next={<Link to="/path/adjust">{m.planAdjustTitle}</Link>}
            />
          );
      }}
    >
      {(plan) => (
        <section
          className="day-plan"
          data-testid="today"
          data-id={plan.id}
          data-date={plan.localDate}
          data-budget={plan.budgetMinutes}
        >
          <p>
            <time dateTime={plan.localDate}>{plan.localDate}</time> ·{" "}
            {plan.estimatedMinutes} / {plan.budgetMinutes} {m.minutes}
          </p>
          {plan.encouragement?.message && <p>{plan.encouragement.message}</p>}
          {plan.notice && <p>{plan.notice}</p>}
          {!plan.items.some((item) => item.type === "review_batch") && (
            <p data-testid="no-review">{m.noReview}</p>
          )}
          {!plan.items.length && (
            <RequestState
              language={lang}
              state="empty"
              next={<Link to="/path">{m.navPath}</Link>}
            />
          )}
          <ol className="study-list">
            {plan.items.map((item) => (
              <li
                key={item.id}
                data-testid="plan-item"
                data-id={item.id}
                data-status={item.status}
              >
                <Link className="plan-item-link" to={"/lesson?item=" + item.id}>
                  <div>
                    <strong>{item.title}</strong>
                    <p>
                      {item.type === "review_batch" ? m.review + " · " : ""}
                      {item.estMinutes} {m.minutes} · {m[item.status]}
                    </p>
                  </div>
                  <span className="button-primary">{m.openLesson}</span>
                </Link>
                {item.masterableUnitId && (
                  <button
                    className="button-secondary"
                    disabled={mastery.busy}
                    onClick={() =>
                      void mastery.run(async (signal) => {
                        await request(
                          "/path/units/" + item.masterableUnitId + "/master",
                          {
                            method: "PUT",
                            body: { mastered: true },
                            signal,
                          },
                        );
                        refresh((value) => value + 1);
                      })
                    }
                  >
                    {m.markMastered}
                  </button>
                )}
              </li>
            ))}
          </ol>
          {mastery.error && <p role="alert">{mastery.error}</p>}
          {plan.summary && (
            <section data-testid="day-summary">
              <SummaryView summary={plan.summary} lang={lang} />
            </section>
          )}
          {plan.suggestedExtra ? (
            <Link
              className="button-secondary"
              to={"/lesson?item=" + plan.suggestedExtra.id}
            >
              {m.extra} · {plan.suggestedExtra.title} ·{" "}
              {plan.suggestedExtra.estMinutes} {m.minutes}
            </Link>
          ) : (
            <button
              className="button-secondary"
              data-testid="extra"
              disabled={extra.busy}
              onClick={() =>
                void extra.run(async (signal) => {
                  const item = await request<PlanItem>("/today/extra", {
                    method: "POST",
                    signal,
                  });
                  navigate("/lesson?item=" + item.id);
                })
              }
            >
              {m.extra}
            </button>
          )}
          {extra.busy && <RequestState language={lang} state="submitting" />}
          {extra.error && (
            <p role="alert">
              {extra.error} <Link to="/path">{m.navPath}</Link>
            </p>
          )}
        </section>
      )}
    </Load>
  );
}
