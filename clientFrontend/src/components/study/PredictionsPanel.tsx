import { useEffect, useRef, useState } from "react";
import { btnPrimary, btnQuiet, btnQuietSoft } from "@/components/pay/PayKit";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CircleNotch, Info } from "@phosphor-icons/react";
import { supabase } from "@/database/supabase";
import { MixedContentRenderer } from "@/components/study/MixedContentRenderer";
import type { AnswersData } from "@/pages/AnswersPage";
import PracticeExam from "./PracticeExam";
import { callFunction, type ApiError } from "@/lib/callFunction";
import ConfirmAction from "@/components/ui/confirm-action";
import LoadFailed from "@/components/layout/LoadFailed";
import EmptyState from "@/components/layout/EmptyState";

type Kind = "cat1" | "cat2" | "exam";

interface ForecastTopic {
  topic_id: number;
  title: string;
  percent: number;
  level: "high" | "medium" | "low" | "none";
  reason: string;
}

interface Forecast {
  kind: Kind;
  topics: ForecastTopic[];
  structure: { questions: number; total_marks: number; types: { type: string; percent: number }[] };
  based_on: { kind: string; year: string }[];
}

type Result =
  | { status: "ready"; forecast: Forecast; generated_at: string; skipped?: number }
  | { status: "preparing"; pending: number; total: number }
  | { status: "not_enough"; need: string }
  | { status: "no_syllabus" };

const KINDS: { id: Kind; label: string }[] = [
  { id: "cat1", label: "CAT 1" },
  { id: "cat2", label: "CAT 2" },
  { id: "exam", label: "Exam" },
];

const fetchForecast = (unitId: number, kind: Kind) => callFunction<Result>("predict-forecast", { unitId, kind });

/** The topic forecast for a unit's next CAT or exam. An estimate from past papers, shown as relative likelihood. */
const PredictionsPanel = ({ unitId, have, noSyllabus, onViewAnswers, onUpgradeAi }: {
  unitId: number;
  /** Past papers already loaded for the unit, so too few is known at once with no request. Same rule as the predict-forecast function. */
  have: { exams: number; cats: number };
  noSyllabus: boolean;
  onViewAnswers?: (data: AnswersData, title: string) => void;
  onUpgradeAi?: () => void;
}) => {
  const enough = (k: Kind) => (k === "exam" ? have.exams >= 2 : have.cats >= 1 && have.exams >= 1);
  const forecastable = KINDS.filter((k) => enough(k.id));
  const [kind, setKind] = useState<Kind>(enough("exam") ? "exam" : forecastable[0]?.id ?? "exam");
  const need = kind === "exam" ? "at least two past exams" : "at least one past CAT and one past exam";
  const known = noSyllabus || !enough(kind);

  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ["forecast", unitId, kind],
    queryFn: () => fetchForecast(unitId, kind),
    enabled: !known,
    // While the past papers are still being read, ask again until they are done.
    refetchInterval: (q) => (q.state.data?.status === "preparing" ? 8000 : false),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  // The tabs are worth showing only when more than one paper can be forecast.
  const showTabs = !noSyllabus && forecastable.length > 1;

  return (
    <div>
      {showTabs && <div role="tablist" aria-label="Which paper to forecast" className="mb-8 inline-flex rounded-full bg-field p-1">
        {KINDS.map((k) => (
          <button
            key={k.id} role="tab" aria-selected={kind === k.id} onClick={() => setKind(k.id)}
            className={`h-10 rounded-full px-5 text-base transition-colors duration-300 ${kind === k.id ? "bg-surface font-medium shadow-sm ring-1 ring-line" : "text-ink-muted hover:text-ink"}`}
          >
            {k.label}
          </button>
        ))}
      </div>}

      {noSyllabus && <EmptyState title="No syllabus yet" message="This unit has no syllabus, so its topics cannot be forecast." />}

      {!noSyllabus && !enough(kind) && <EmptyState title="Not enough past papers yet" message={`There are too few to forecast this unit. It needs ${need}.`} />}

      {isLoading && <p className="flex items-center gap-2 text-base text-ink-muted" role="status"><CircleNotch size={18} className="animate-spin" /> Reading the past papers…</p>}

      {error && (error as ApiError).aiRequired ? (
        <div className="max-w-[560px]">
          <p className="text-base text-ink-muted">Forecasts and practice papers are part of the AI add-on for your semester pass.</p>
          {onUpgradeAi && (
            <button onClick={onUpgradeAi} className={`mt-4 ${btnPrimary}`}>
              Add AI features
            </button>
          )}
        </div>
      ) : error && (
        <LoadFailed
          className="mx-0"
          title="Couldn't load the forecast"
          message="We could not reach the server. Check your connection and try again."
          onRetry={() => refetch()}
        />
      )}

      {data?.status === "preparing" && (
        <p className="flex items-center gap-2 text-base text-ink-muted" role="status">
          <CircleNotch size={18} className="animate-spin" /> Analysing past papers ({data.total - data.pending} of {data.total} done). This happens once for the unit.
        </p>
      )}

      {data?.status === "not_enough" && (
        <EmptyState title="Not enough past papers yet" message={`There are too few to forecast this unit. It needs ${data.need}.`} />
      )}

      {data?.status === "no_syllabus" && (
        <EmptyState title="No syllabus yet" message="This unit has no syllabus, so its topics cannot be forecast." />
      )}

      {data?.status === "ready" && (
        <>
          <Likelihood forecast={data.forecast} />
          <PracticePaper unitId={unitId} kind={kind} topics={data.forecast.topics} onViewAnswers={onViewAnswers} />
        </>
      )}
    </div>
  );
};


const SEGMENTS = 10;
const SPRING = "ease-[cubic-bezier(0.32,0.72,0,1)]";
const LEVEL_FILL: Record<ForecastTopic["level"], string> = { high: "bg-brand-solid", medium: "bg-brand/60", low: "bg-ink-muted/50", none: "bg-ink-muted/30" };

/** A meter of ten segments that fill in one after another when the panel opens. */
const Meter = ({ t, on, className = "" }: { t: ForecastTopic; on: boolean; className?: string }) => {
  const filled = Math.round(Math.min(100, Math.max(0, t.percent)) / SEGMENTS);
  return (
    <div className={`flex gap-1 ${className}`} role="img" aria-label={`${Math.round(t.percent)} percent likely`}>
      {Array.from({ length: SEGMENTS }, (_, i) => (
        <span key={i} className="relative h-1 flex-1 overflow-hidden rounded-full bg-line">
          {i < filled && <span className={`absolute inset-0 rounded-full ${LEVEL_FILL[t.level]} transition-[transform,opacity] duration-700 ${SPRING} ${on ? "scale-x-100 opacity-100" : "origin-left scale-x-0 opacity-0"}`} style={{ transitionDelay: `${i * 60}ms` }} />}
        </span>
      ))}
    </div>
  );
};

/** Which topics the next paper is likely to cover: the top three as cards, the rest as a ranked list, each with the reason from the past papers. */
const Likelihood = ({ forecast }: { forecast: Forecast }) => {
  const [open, setOpen] = useState(false);
  const [on, setOn] = useState(false);
  // Meters start empty and fill a frame after opening, so the fill animates instead of appearing.
  useEffect(() => {
    if (!open) return;
    const r = requestAnimationFrame(() => setOn(true));
    return () => { cancelAnimationFrame(r); setOn(false); };
  }, [open]);
  const topics = [...forecast.topics].sort((a, b) => b.percent - a.percent);
  if (topics.length === 0) return null;
  const [lead, rest] = [topics.slice(0, 3), topics.slice(3)];
  return (
    <section aria-label="Topic likelihood" className="mb-12">
      {/* Hidden until asked for: most students only want the practice paper below. */}
      <button
        type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="likely-topics"
        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-field px-5 text-base font-medium transition-[background-color,transform] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-field-strong active:scale-[0.98]"
      >
        {open ? "Hide likely topics" : "Show likely topics"}
      </button>
      {open && (
        <div id="likely-topics" className="mt-6">
          <p className="text-sm text-ink-muted">
            An estimate from {forecast.based_on.length} past {forecast.based_on.length === 1 ? "paper" : "papers"}. It shows what is more likely, not what will come up.
          </p>

          <ol className="mt-4 grid gap-3 md:grid-cols-3">
            {lead.map((t, i) => (
              <li key={t.topic_id} className="flex flex-col rounded-xl bg-field p-4">
                <span className="text-xs text-ink-muted">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-4 text-3xl tabular-nums leading-none">{Math.round(t.percent)}<span className="ml-0.5 text-base text-ink-muted">%</span></p>
                <Meter t={t} on={on} className="mt-3" />
                <p className="mt-4 font-literata text-base leading-snug">{t.title}</p>
                {t.reason && <p className="mt-1.5 text-sm text-ink-muted">{t.reason}</p>}
              </li>
            ))}
          </ol>

          {rest.length > 0 && (
            <ol className="mt-3 px-4">
              {rest.map((t, i) => (
                <li key={t.topic_id} className="py-3">
                  <div className="grid grid-cols-[1.75rem_1fr_auto] items-center gap-x-3 gap-y-2 md:grid-cols-[1.75rem_1fr_9rem_3rem]">
                    <span className="text-xs text-ink-muted">{String(i + 4).padStart(2, "0")}</span>
                    <p className="min-w-0 text-base font-medium">{t.title}</p>
                    <p className="text-right text-sm tabular-nums text-ink-muted md:order-last">{Math.round(t.percent)}%</p>
                    <Meter t={t} on={on} className="col-span-3 col-start-1 md:col-span-1 md:col-start-auto" />
                  </div>
                  {t.reason && <p className="mt-1.5 text-sm text-ink-muted md:pl-10">{t.reason}</p>}
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </section>
  );
};

interface PracticeQuestion { number: string; text: string; marks: number; topic_id: number | null; type: string; reason: string }
interface Paper { title: string; duration_minutes: number; instructions: string; total_marks: number; questions: PracticeQuestion[] }
type PaperResult =
  | { status: "none" }
  | { status: "needs_forecast" }
  | { status: "ready"; paper: Paper; answers: AnswersData | null; meta: { generated_at: string; generations_left: number; outdated: boolean; serial: number } };

/** The student's own AI-written practice paper for this kind of paper: saved for them, so it never changes while they read it. */
const PracticePaper = ({ unitId, kind, topics, onViewAnswers }: { unitId: number; kind: Kind; topics: ForecastTopic[]; onViewAnswers?: (data: AnswersData, title: string) => void }) => {
  const queryClient = useQueryClient();
  const key = ["practice-paper", unitId, kind];
  const kindLabel = KINDS.find((k) => k.id === kind)!.label;

  const { data, isLoading } = useQuery({ queryKey: key, queryFn: () => callFunction<PaperResult>("predict-paper", { unitId, kind, action: "get" }), staleTime: Infinity, retry: false });
  const write = useMutation({
    mutationFn: (action: "generate" | "regenerate") => callFunction<PaperResult>("predict-paper", { unitId, kind, action }),
    onSuccess: (result) => queryClient.setQueryData(key, result),
  });

  const paper = data?.status === "ready" ? data : null;

  // The model answers are written right after the paper, in the background. Ask for them once, as soon as the paper is here.
  const writeAnswers = useMutation({
    mutationFn: () => callFunction<PaperResult>("predict-paper", { unitId, kind, action: "answers" }),
    // Each call writes a few answers; keep asking until the set is complete.
    onSuccess: (result) => {
      queryClient.setQueryData(key, result);
      if (result.status === "ready" && !result.answers) writeAnswers.mutate();
    },
  });
  const asked = useRef("");
  const paperStamp = paper ? paper.meta.generated_at : "";
  useEffect(() => {
    if (paper && !paper.answers && asked.current !== paperStamp) {
      asked.current = paperStamp;
      writeAnswers.mutate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paperStamp, paper?.answers]);
  const topicName = (id: number | null) => topics.find((t) => t.topic_id === id)?.title;

  // The student's attempts at this unit's papers (status and score), to label the exam button and list marked papers.
  const { data: attempts = [] } = useQuery({
    queryKey: ["practice-attempts", unitId],
    queryFn: async () => {
      const { data } = await supabase.from("practice_attempts").select("kind, paper_serial, status, marked_at, result, answers").eq("unit_id", unitId).order("paper_serial", { ascending: false });
      return (data ?? []) as { kind: Kind; paper_serial: number; status: string; marked_at: string | null; result: { score: number; total: number } | null; answers: Record<string, { text?: string; files?: string[] }> | null }[];
    },
  });
  const [examSerial, setExamSerial] = useState<number | null>(null);
  const top = useRef<HTMLElement>(null);
  const firstRender = useRef(true);
  // Opening or leaving the exam changes the page height, so bring the section back into view.
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    top.current?.scrollIntoView({ block: "start" });
  }, [examSerial]);
  const serial = paper?.meta.serial;
  const mine = attempts.find((a) => a.kind === kind && a.paper_serial === serial);
  const history = attempts.filter((a) => a.kind === kind && a.status === "marked" && a.result);

  if (examSerial !== null) {
    return (
      <section ref={top} className="mx-auto max-w-[720px] scroll-mt-32" aria-label="Practice paper">
        <PracticeExam unitId={unitId} kind={kind} serial={examSerial} intro={paper ? { questions: paper.paper.questions.length, marks: paper.paper.total_marks, minutes: paper.paper.duration_minutes } : undefined} onClose={() => { setExamSerial(null); queryClient.invalidateQueries({ queryKey: ["practice-attempts", unitId] }); }} onViewAnswers={onViewAnswers} />
      </section>
    );
  }


  return (
    <section ref={top} className="mx-auto max-w-[720px] scroll-mt-32" aria-label="Practice paper">
      {isLoading && <p className="flex items-center gap-2 text-base text-ink-muted" role="status"><CircleNotch size={18} className="animate-spin" /> Checking for your paper…</p>}

      {!isLoading && !paper && (
        <button
          onClick={() => write.mutate("generate")}
          disabled={write.isPending}
          className={btnPrimary}
        >
          {write.isPending ? <><CircleNotch size={18} className="animate-spin" /> Writing your paper…</> : `Generate ${kindLabel}`}
        </button>
      )}

      {write.isError && <p className="mt-3 text-base text-danger" role="alert">{(write.error as Error).message}</p>}

      {paper && (
        <div>
          <p className="flex items-start gap-2 text-sm text-ink-muted">
            <Info size={16} className="mt-0.5 shrink-0" />
            Written by AI from this unit's past-paper patterns. It is practice, not a real past paper.
          </p>
          {paper.meta.outdated && <p className="mt-2 text-sm text-ink-muted">New past papers have been added since this was written. Updating it is free.</p>}

          {/* The way in to answering: this page only shows the questions, answers are written (and marked) in the attempt. */}
          {serial !== undefined && (() => {
            const total = paper.paper.questions.length;
            const done = Object.values(mine?.answers ?? {}).filter((v) => v.text?.trim() || v.files?.length).length;
            const [title, sub, cta] =
              !mine ? ["Try this paper yourself", "Write your answers, then hand in to have them marked. You get your marks and the topics to revise.", "Start attempt"]
              : mine.status === "marked" && mine.result ? [`You scored ${mine.result.score} of ${mine.result.total}`, "See which questions lost marks and the model answers.", "View my marks"]
              : mine.status === "marking" && done === 0 ? ["This attempt was handed in empty", "Nothing was written, so there is nothing to mark. Start again to answer it.", "Start again"]
              : mine.status === "marking" ? ["Marking your attempt", "This can take a few minutes.", "See progress"]
              : [done === 0 ? "Your attempt is open" : "Your attempt is in progress", `${done} of ${total} questions answered. Your answers are saved as you type.`, "Continue attempt"];
            return (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-2xl bg-field p-4">
                <div className="min-w-0">
                  <p className="text-base font-medium">{title}</p>
                  <p className="mt-0.5 text-sm text-ink-muted">{sub}</p>
                </div>
                <button onClick={() => setExamSerial(serial)} className={btnPrimary}>{cta}</button>
              </div>
            );
          })()}

          <ol className="mt-6 flex flex-col">
            {paper.paper.questions.map((q) => (
              <li key={q.number} className="border-t border-line py-5 first:border-t-0 first:pt-0">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-field-soft px-2.5 py-1 font-medium text-ink-soft">Q{q.number}</span>
                  <span className="rounded-full bg-info-bg px-2.5 py-1 font-medium text-info-fg">{q.marks} marks</span>
                  {topicName(q.topic_id) && <span className="rounded-full bg-field-soft px-2.5 py-1 text-ink-muted">{topicName(q.topic_id)}</span>}
                </div>
                <p className="mt-3 whitespace-pre-wrap text-base">{q.text}</p>
                <AnswerDropdown
                  answer={paper.answers?.questions.find((a) => a.question_number === q.number)}
                  writing={!paper.answers && writeAnswers.isPending}
                  failed={!paper.answers && writeAnswers.isError}
                  retry={() => writeAnswers.mutate()}
                />
              </li>
            ))}
          </ol>

          <div className="mt-4 flex flex-wrap items-center gap-2 md:gap-3">
            {onViewAnswers && (
              <button
                onClick={() => paper.answers && onViewAnswers(paper.answers, paper.paper.title)}
                disabled={!paper.answers}
                className={btnQuietSoft}
              >
                {paper.answers ? "Answers" : <><CircleNotch size={16} className="animate-spin" /> Answers</>}
              </button>
            )}
            <ConfirmAction
              skip={paper.meta.outdated}
              title="Write a new practice paper?"
              description="This writes a new practice paper and replaces this one."
              confirmLabel="Write a new paper"
              onConfirm={() => write.mutate("regenerate")}
              trigger={
                <button
                  disabled={write.isPending || (!paper.meta.outdated && paper.meta.generations_left === 0)}
                  className={`${btnQuiet} border border-line`}
                >
                  {write.isPending
                    ? <><CircleNotch size={16} className="animate-spin" /> Writing…</>
                    : paper.meta.outdated ? "Update paper" : `New paper (${paper.meta.generations_left})`}
                </button>
              }
            />
          </div>

          {history.length > 0 && (
            <div className="mt-10">
              <p className="text-sm text-ink-muted">Marked papers</p>
              <ul className="mt-2 flex flex-col">
                {history.map((h) => (
                  <li key={h.paper_serial} className="border-b border-line">
                    <button onClick={() => setExamSerial(h.paper_serial)} className="flex min-h-12 w-full items-center justify-between gap-4 text-left text-base transition-opacity duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:opacity-60">
                      <span>{h.marked_at ? new Date(h.marked_at).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : kindLabel}</span>
                      <span className="tabular-nums text-ink-muted">{h.result!.score}/{h.result!.total}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

/** One question's model answer, folded away until the student opens it. */
const AnswerDropdown = ({ answer, writing, failed, retry }: { answer?: AnswersData["questions"][number]; writing: boolean; failed: boolean; retry: () => void }) => {
  if (!answer) {
    return (
      <p className="mt-3 text-sm text-ink-muted">
        {failed
          ? <>Could not write the answers. <button onClick={retry} className="font-medium text-brand">Try again</button></>
          : writing ? <span className="inline-flex items-center gap-2"><CircleNotch size={14} className="animate-spin" /> Writing the answer…</span> : null}
      </p>
    );
  }
  const breakdown = answer.marks_allocation?.breakdown ?? [];
  return (
    <details className="group mt-3">
      <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-sm font-medium text-brand [&::-webkit-details-marker]:hidden">
        <span className="group-open:hidden">Show the answer</span><span className="hidden group-open:inline">Hide the answer</span>
      </summary>
      <div className="mt-2 rounded-xl bg-field-soft p-4 group-open:animate-in group-open:fade-in-0 group-open:slide-in-from-top-1 group-open:duration-500 motion-reduce:animate-none">
        <p className="text-sm text-ink-muted">Model answer</p>
        <div className="mt-2 text-base text-ink-soft [&_p:last-child]:mb-0 [&_p]:mb-3"><MixedContentRenderer text={answer.answer.final_answer} /></div>
        {breakdown.length > 0 && (
          <>
            <p className="mt-4 text-sm text-ink-muted">How the marks are awarded</p>
            <ul className="mt-2 flex flex-col text-base text-ink-soft">
              {breakdown.map((b, i) => (
                <li key={i} className="flex items-start justify-between gap-4 border-b border-line-soft py-2 first:pt-0 last:border-b-0">
                  <span className="min-w-0">{b.step}</span><span className="shrink-0 tabular-nums text-ink-muted">{b.marks}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </details>
  );
};

export default PredictionsPanel;
