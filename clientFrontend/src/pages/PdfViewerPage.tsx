import { useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { ArrowsIn, ArrowsOut, CaretDown, CaretUp, ListChecks, Minus, Plus, Question } from "@phosphor-icons/react";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { QuietButton } from "@/components/pay/PayKit";
import PageCrumbs from "@/components/layout/PageCrumbs";
import EmptyState from "@/components/layout/EmptyState";

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;

interface PdfViewerPageProps {
  url: string;
  title?: string;
  onBack: () => void;
  /** Notes offer a quiz; past papers offer model answers; anything else offers neither. */
  kind?: "note" | "paper" | null;
  onQuiz?: () => void;
  onModelAnswers?: () => void;
}

const BASE_WIDTH = 720;
const FULL_WIDTH = 960;
const iconBtn =
  "flex size-11 items-center justify-center rounded-full bg-field text-ink md:size-10 transition-[transform,background-color,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-field-strong active:scale-95 disabled:opacity-40 disabled:pointer-events-none";

/** Renders its page only once it is near the screen, so a long paper opens fast. */
const LazyPage = ({ index, width, rotation, onVisible, register }: {
  index: number; width: number; rotation: number;
  onVisible: (page: number) => void; register: (i: number, el: HTMLDivElement | null) => void;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(index === 0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    register(index, el);
    const nearObs = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "1200px 0px" });
    const midObs = new IntersectionObserver(([e]) => e.isIntersecting && onVisible(index + 1), { rootMargin: "-45% 0px -45% 0px" });
    nearObs.observe(el); midObs.observe(el);
    return () => { nearObs.disconnect(); midObs.disconnect(); register(index, null); };
  }, [index, onVisible, register]);

  return (
    <div
      ref={ref}
      style={{ width, minHeight: near ? undefined : width * 1.3 }}
      className="mb-4 max-w-full scroll-mt-24 overflow-hidden border border-line bg-white"
    >
      {near ? (
        <Page pageNumber={index + 1} width={width} rotate={rotation} renderTextLayer renderAnnotationLayer
          loading={<div style={{ height: width * 1.3 }} className="animate-pulse" />} />
      ) : (
        <div className="flex flex-col gap-3 p-10" aria-hidden>
          {[40, 100, 90, 100, 60, 95].map((w, i) => (
            <div key={i} style={{ width: `${w}%` }} className="h-2.5 rounded-full bg-field" />
          ))}
        </div>
      )}
    </div>
  );
};

export default function PdfViewerPage({ url, title, onBack, kind, onQuiz, onModelAnswers }: PdfViewerPageProps) {
  const [numPages, setNumPages] = useState(0);
  const [current, setCurrent] = useState(1);
  const [scale, setScale] = useState(1);
  const pageEls = useRef<(HTMLDivElement | null)[]>([]);
  const register = useRef((i: number, el: HTMLDivElement | null) => { pageEls.current[i] = el; }).current;
  const [vw, setVw] = useState(typeof window === "undefined" ? 1024 : window.innerWidth);
  // Full screen: only the pages, with one glass button to leave. Uses the browser's fullscreen where it exists (not iPhones), and a full-window layer everywhere.
  const [full, setFull] = useState(false);
  const enterFull = () => { setFull(true); document.documentElement.requestFullscreen?.().catch(() => {}); };
  const exitFull = () => { setFull(false); if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); };

  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && exitFull();
    const onFs = () => { if (!document.fullscreenElement) setFull(false); };
    window.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", onFs);
    return () => { window.removeEventListener("keydown", onKey); document.removeEventListener("fullscreenchange", onFs); };
  }, [full]);

  // Leaving the page must also leave browser fullscreen.
  useEffect(() => () => { if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); }, []);

  useEffect(() => {
    const on = () => setVw(window.innerWidth);
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);

  // 100% is a comfortable 720px on desktop and the full width (minus gutters) on phones.
  const width = Math.round(Math.min(full ? FULL_WIDTH : BASE_WIDTH, vw - 32) * (full ? 1 : scale));
  const goTo = (n: number) => pageEls.current[n - 1]?.scrollIntoView({ behavior: "smooth", block: "start" });
  const heading = title || "Paper";
  const action =
    kind === "note" && onQuiz ? { label: "Quiz", Icon: Question, run: onQuiz }
    : kind === "paper" && onModelAnswers ? { label: "Model answers", Icon: ListChecks, run: onModelAnswers }
    : null;

  if (!url) {
    return (
      <div className="font-geist">
        <EmptyState className="min-h-[60vh] justify-center" title="No paper selected" message="Pick a paper from your unit and it will open here.">
          <QuietButton tone="soft" onClick={onBack}>Back to resources</QuietButton>
        </EmptyState>
      </div>
    );
  }

  const zoomBy = (d: number) => setScale((s) => Math.min(2, Math.max(0.5, +(s + d).toFixed(2))));
  const divider = <span className="my-1 h-px w-5 bg-line" />;

  // Pulled up under the floating navbar (60px on phones, 64px from md) so this page's background fills the strip behind it.
  return (
    <div className={full
      ? "fixed inset-0 z-[60] overflow-y-auto bg-field py-6 font-geist text-ink"
      : "-mt-[60px] bg-field pb-28 pt-[60px] font-geist text-ink md:-mt-16 md:pb-16 md:pt-16"}>
      {full && (
        <button
          onClick={exitFull}
          aria-label="Exit full screen"
          className="fixed right-4 top-4 z-[70] flex size-11 items-center justify-center rounded-full bg-surface/60 text-ink shadow-float ring-1 ring-white/40 backdrop-blur-xl transition-[transform,background-color] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-surface/80 active:scale-95"
        >
          <ArrowsIn size={20} />
        </button>
      )}

      {/* Breadcrumb: back, then My units / unit / this paper, lined up with the pages beneath it. */}
      {!full && <PageCrumbs inUnit className="max-w-[752px] px-4 pb-6 md:pb-8" onHome={onBack} trail={[]} current={heading} />}

      {/* View controls: one vertical dock at the bottom right. The wrapper is fixed, so the blur never touches scrolling content. */}
      {!full && (
        <div className="fixed bottom-5 right-4 z-40 flex flex-col items-end gap-3 md:bottom-8 md:right-8">
          {action && (
            <button
              onClick={action.run}
              aria-label={action.label}
              className="group relative flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-float transition-[transform,background-color] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-primary-dark active:scale-95"
            >
              <action.Icon size={20} />
              <span className="pointer-events-none absolute right-full mr-3 translate-x-1 whitespace-nowrap rounded-full bg-ink px-3 py-1.5 text-xs font-medium text-surface opacity-0 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100">
                {action.label}
              </span>
            </button>
          )}
          {/* Nested ring: a hairline shell around the glass core. */}
          <div className="rounded-full bg-surface/50 p-1 shadow-float ring-1 ring-line backdrop-blur-xl">
            <div className="flex flex-col items-center gap-1 rounded-full bg-surface/90 p-1">
              <button className={iconBtn} aria-label="Previous page" disabled={current <= 1} onClick={() => goTo(current - 1)}><CaretUp size={18} /></button>
              <div className="flex flex-col items-center font-geist-mono text-xs tabular-nums leading-none" aria-label={`Page ${current} of ${numPages || "unknown"}`}>
                <span className="text-ink">{current}</span>
                <span className="my-1 h-px w-3 bg-line" />
                <span className="text-ink-muted">{numPages || "–"}</span>
              </div>
              <button className={iconBtn} aria-label="Next page" disabled={current >= numPages} onClick={() => goTo(current + 1)}><CaretDown size={18} /></button>
              <div className="hidden flex-col items-center gap-1 md:flex">
                {divider}
                <button className={iconBtn} aria-label="Zoom in" disabled={scale >= 2} onClick={() => zoomBy(0.25)}><Plus size={16} /></button>
                <span className="font-geist-mono text-xs tabular-nums text-ink-muted">{Math.round(scale * 100)}%</span>
                <button className={iconBtn} aria-label="Zoom out" disabled={scale <= 0.5} onClick={() => zoomBy(-0.25)}><Minus size={16} /></button>
              </div>
              {divider}
              <button className={iconBtn} onClick={enterFull} aria-label="Full screen"><ArrowsOut size={18} /></button>
            </div>
          </div>
        </div>
      )}

      {/* Pages */}
      <div className="flex flex-col items-center px-4">
        <Document
          file={url}
          onLoadSuccess={({ numPages: n }) => { setNumPages(n); setCurrent(1); }}
          loading={<p className="py-20 text-sm text-ink-muted" role="status">Opening the paper…</p>}
          error={<p className="py-20 text-base text-danger" role="alert">We couldn’t open this paper. Please try again.</p>}
        >
          {Array.from({ length: numPages }, (_, i) => (
            <LazyPage key={i} index={i} width={width} rotation={0} onVisible={setCurrent} register={register} />
          ))}
        </Document>
      </div>
    </div>
  );
}
