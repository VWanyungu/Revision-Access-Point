import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import SiteFooter from "@/components/layout/SiteFooter";
import { EASE, Reveal } from "@/components/layout/Reveal";
import logoInk from "@/assets/auth/logo-ink.svg";
import logoLight from "@/assets/auth/logo-light.svg";
import {
  ArrowElbowRightDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  ArrowCounterClockwise,
  CheckCircle,
  FileText,
  Gear,
  ListChecks,
  Minus,
  Pause,
  PlayCircle,
  Plus,
  SkipForward,
  X,
} from "@phosphor-icons/react";

interface LandingPageProps {
  onNavigateSignUp: () => void;
}



// ─── Button-in-button CTA ────────────────────────────────────────────────────

const PillCta = ({ label, onClick }: { label: string; onClick: () => void }) => (
  <button
    onClick={onClick}
    className="group inline-flex items-center gap-4 rounded-full bg-[hsl(var(--red))] py-1.5 pl-6 pr-1.5 text-base font-medium text-white transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98]"
  >
    {label}
    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[hsl(var(--red))] transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:-translate-y-px group-hover:translate-x-1 group-hover:scale-105">
      <ArrowRight size={20} weight="light" />
    </span>
  </button>
);

// ─── Double-bezel plate ──────────────────────────────────────────────────────

const Plate = ({ children }: { children: React.ReactNode }) => (
  <div className="h-[410px] overflow-hidden rounded-3xl border border-line/60 bg-card p-6">
    <div className="flex flex-col gap-4">{children}</div>
  </div>
);

// ─── Plates (product vignettes) ──────────────────────────────────────────────

const PaperCell = ({ pages }: { pages?: string }) =>
  pages ? (
    <div className="flex h-[84px] flex-col justify-center gap-2 whitespace-nowrap rounded-xl border border-line-soft bg-card p-3">
      <div className="flex items-center gap-2">
        <FileText size={16} weight="light" />
        <span className="flex-1 text-sm font-medium">Paper</span>
        <span className="text-sm text-muted-foreground">{pages}</span>
      </div>
      <div className="flex items-center gap-2 text-sm font-medium text-brand">
        <ListChecks size={16} weight="light" />
        Model answers
      </div>
    </div>
  ) : (
    <div className="flex h-[84px] items-center rounded-xl bg-muted p-3 text-sm text-muted-foreground">
      Not uploaded
    </div>
  );

const PastPapersPlate = () => (
  <Plate>
    <div className="rounded-xl bg-band-raised px-5 py-3.5 text-band-fg">
      <p className="text-base font-medium">Software Project Management</p>
      <p className="text-sm text-band-muted">BCS 412 · Year 4, Semester 1</p>
    </div>
    {[
      { year: "2025/26", cells: ["4 pages", "6 pages", "9 pages"] },
      { year: "2024/25", cells: ["3 pages", undefined, "8 pages"] },
    ].map((row) => (
      <div key={row.year} className="flex flex-col gap-2">
        <p className="text-base font-medium">{row.year}</p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {row.cells.map((c, i) => (
            <PaperCell key={i} pages={c} />
          ))}
        </div>
      </div>
    ))}
  </Plate>
);

const AnswersPlate = () => (
  <Plate>
    <div className="flex justify-between text-xs font-medium text-muted-foreground">
      <span>Question 1(b)</span>
      <span className="font-geist-mono text-sm font-normal">10 marks</span>
    </div>
    <p className="text-base font-medium">
      Draw the activity-on-node network, then identify the critical path and the minimum project
      duration.
    </p>
    <div className="rounded-xl bg-brand/10 px-4 py-3">
      <p className="mb-1.5 text-xs font-medium text-brand">Model answer</p>
      <p className="text-base">
        Critical path A, B, D, E. Minimum duration 3 + 4 + 6 + 3 = 16 days. C has 2 days of float.
      </p>
    </div>
    {[
      ["Draws the network correctly", 4],
      ["Finds the critical path", 4],
      ["States the duration", 2],
    ].map(([t, m]) => (
      <div key={t} className="flex justify-between border-b border-line-soft pb-2 text-sm">
        <span>{t}</span>
        <span className="font-geist-mono">{m}</span>
      </div>
    ))}
  </Plate>
);

const QuizPlate = () => (
  <Plate>
    <p className="text-xs font-medium text-muted-foreground">Lecture 3 quiz · Question 4 of 10</p>
    <p className="text-lg font-medium">Which process group produces the project charter?</p>
    {["Planning", "Initiating", "Executing", "Monitoring and controlling"].map((t, i) => {
      const selected = i === 1;
      return (
        <div
          key={t}
          className={`flex items-center gap-3 rounded-xl bg-card px-4 py-3.5 ${
            selected ? "border-2 border-brand-solid" : "border border-line"
          }`}
        >
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-medium ${
              selected ? "bg-brand-solid text-white" : "border border-line"
            }`}
          >
            {"ABCD"[i]}
          </span>
          <span className="text-base">{t}</span>
        </div>
      );
    })}
  </Plate>
);

// The real navbar timer pill and its settings popover (see NavTimer), with a paper dimmed behind them.
const STEP = "flex size-8 items-center justify-center rounded-full bg-field text-ink";
const GHOST = "flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-ink-muted";

const TimerPlate = () => (
  <Plate>
    <div className="flex items-center justify-between">
      <img src={logoLight} alt="" className="h-7 w-auto dark:hidden" />
      <img src={logoInk} alt="" className="hidden h-7 w-auto dark:block" />
      <div className="relative flex items-center gap-0.5 overflow-hidden rounded-full bg-field py-0.5 pl-3 pr-0.5">
        <span className="text-xs font-medium text-ink-muted">Focus</span>
        <span className="mx-1.5 font-geist-mono text-sm tabular-nums">18:42</span>
        <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Pause size={14} weight="fill" />
        </span>
        <span className="flex size-8 items-center justify-center text-ink-muted">
          <Gear size={16} />
        </span>
        <div className="absolute inset-x-0 bottom-0 h-0.5 bg-line">
          <div className="h-full w-[24%] bg-primary" />
        </div>
      </div>
    </div>
    <div className="flex flex-1 gap-5">
      <div className="flex flex-1 flex-col gap-3 pt-2">
        {["w-3/4", "w-full", "w-11/12", "w-2/3", "w-full", "w-4/5"].map((w, i) => (
          <span key={i} className={`h-2.5 rounded-full bg-muted ${w}`} />
        ))}
      </div>
      <div className="w-72 shrink-0 self-start rounded-2xl border border-line bg-card p-4 shadow-[0_10px_32px_hsl(var(--ink)/0.08)]">
        <div className="mb-4 flex rounded-full bg-field p-1">
          <span className="flex h-8 flex-1 items-center justify-center rounded-full bg-surface text-sm font-medium ring-1 ring-line">Focus</span>
          <span className="flex h-8 flex-1 items-center justify-center rounded-full text-sm text-ink-muted">Break</span>
        </div>
        <div className="flex flex-col gap-3">
          {[["Focus length", 25], ["Break length", 5]].map(([label, m]) => (
            <div key={label} className="flex items-center justify-between">
              <span className="text-sm text-ink-muted">{label}</span>
              <div className="flex items-center gap-2">
                <span className={STEP}><Minus size={14} /></span>
                <span className="min-w-[3.5rem] text-center font-geist-mono text-sm tabular-nums">{m} min</span>
                <span className={STEP}><Plus size={14} /></span>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-ink-muted">2 sessions done today</p>
        <div className="mt-4 flex items-center gap-1 border-t border-line pt-3">
          <span className={GHOST}><ArrowCounterClockwise size={16} /> Reset</span>
          <span className={GHOST}><SkipForward size={16} /> Skip</span>
          <span className={`${GHOST} ml-auto`}><X size={16} /> Hide</span>
        </div>
      </div>
    </div>
  </Plate>
);

// The real tutorial cards (see UnitDashboard): 16:9 video, mono date, title, two-line description.
const TutorialsPlate = () => (
  <Plate>
    <div className="grid grid-cols-2 gap-x-6 gap-y-6">
      {[
        ["Critical path method, step by step", "12 Nov 2026", "A worked example of finding the critical path on an activity-on-node network."],
        ["Float and slack explained", "10 Nov 2026", "What float means for each activity, and how to calculate it from the network."],
        ["Estimating with PERT", "03 Nov 2026", "Optimistic, likely and pessimistic estimates combined into one expected duration."],
        ["Earned value in five minutes", "29 Oct 2026", "Planned value, earned value and actual cost, and how to read the variances."],
      ].map(([title, date, desc]) => (
        <div key={title}>
          <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-sm bg-gradient-to-br from-brand-solid to-band">
            <PlayCircle size={48} weight="fill" className="text-white drop-shadow" />
          </div>
          <p className="mt-3 font-geist-mono text-sm text-ink-muted">Updated {date}</p>
          <p className="mt-1 text-base font-medium">{title}</p>
          <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{desc}</p>
        </div>
      ))}
    </div>
  </Plate>
);

// ─── What we offer ───────────────────────────────────────────────────────────

const offers = [
  {
    title: "Past papers and CATs",
    body: "Every sitting we have for your unit, in one grid. Gaps are marked, not hidden, so you know what to ask your class rep for.",
    plate: <PastPapersPlate />,
  },
  {
    title: "Model answers",
    body: "Worked answers for any CAT or exam, with how each mark is earned. Check them against your lecture notes.",
    plate: <AnswersPlate />,
  },
  {
    title: "Notes and quizzes",
    body: "Read the notes, then tap Quiz me for 5 to 15 questions and a review of the ones you missed.",
    plate: <QuizPlate />,
  },
  {
    title: "Tutorials",
    body: "Short videos chosen for your unit, so you can watch a topic explained instead of only reading it.",
    plate: <TutorialsPlate />,
  },
  {
    title: "Focus timer",
    body: "A Pomodoro timer that stays on when you open a paper.",
    plate: <TimerPlate />,
  },
];

const CARD_GAP = 16;

const ArrowBtn = ({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button
    aria-label={label}
    disabled={disabled}
    onClick={onClick}
    className="focus-ring flex h-11 w-11 items-center justify-center rounded-full border border-line-strong transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-px active:scale-95 disabled:pointer-events-none disabled:opacity-30"
  >
    {children}
  </button>
);

const WhatWeOffer = () => {
  const reduce = useReducedMotion();
  const scroller = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  const pitch = () => (scroller.current?.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0;

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    setActive(atEnd ? offers.length - 1 : Math.round(el.scrollLeft / (pitch() + CARD_GAP)));
  };

  const go = (i: number) =>
    scroller.current?.scrollTo({ left: i * (pitch() + CARD_GAP), behavior: reduce ? "auto" : "smooth" });

  return (
    <section id="get" aria-label="What we offer" className="relative z-10 snap-start py-16 md:py-32">
      <div className="mx-auto max-w-[1440px]">
        <Reveal className="flex items-end justify-between gap-6 px-4 md:px-[120px]">
          <h2 className="flex items-start gap-3 whitespace-nowrap text-[2.125rem] font-light tracking-tight md:text-6xl">
            What we offer
            <ArrowElbowRightDown aria-hidden weight="light" className="mt-2 size-6 shrink-0 text-muted-foreground md:mt-4 md:size-8" />
          </h2>
          <a
            href="#pricing"
            className="group focus-ring inline-flex h-11 shrink-0 items-center gap-3 rounded-full border border-line-strong py-1 pl-5 pr-1 text-base transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98] max-sm:hidden"
          >
            See pricing
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-band text-white transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:-translate-y-px group-hover:translate-x-0.5 group-hover:scale-105">
              <ArrowUpRight size={16} weight="light" />
            </span>
          </a>
        </Reveal>

        <Reveal delay={0.15}>
          <ul
            ref={scroller}
            onScroll={onScroll}
            className="mt-10 flex snap-x snap-mandatory scroll-pl-4 gap-4 overflow-x-auto overscroll-x-contain px-4 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] md:mt-16 md:scroll-pl-[120px] md:px-[120px] [&::-webkit-scrollbar]:hidden"
          >
            {offers.map(({ title, body, plate }) => (
              <li key={title} className="w-[340px] shrink-0 snap-start md:w-[440px]">
                {/* Outer shell + inner core */}
                <article className="group flex h-full flex-col rounded-[2rem] border border-line/60 bg-card p-2 transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-1">
                  <div aria-hidden className="relative h-[280px] overflow-hidden md:h-[320px] rounded-[calc(2rem-0.5rem)] bg-muted">
                    <div className="absolute left-3 top-3 w-[520px] origin-top-left [--s:0.56] [transform:scale(var(--s))] md:[--s:0.75]">{plate}</div>
                    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-muted to-transparent" />
                  </div>
                  <div className="flex flex-1 flex-col gap-3 px-4 pb-4 pt-6">
                    <h3 className="text-[1.375rem] font-light md:text-xl">{title}</h3>
                    <p className="text-base text-muted-foreground">{body}</p>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </Reveal>

        <div className="mt-8 flex items-center justify-between px-4 md:px-[120px]">
          <div className="flex gap-2">
            <ArrowBtn label="Previous" disabled={active === 0} onClick={() => go(active - 1)}>
              <ArrowLeft size={18} weight="light" />
            </ArrowBtn>
            <ArrowBtn label="Next" disabled={active === offers.length - 1} onClick={() => go(active + 1)}>
              <ArrowRight size={18} weight="light" />
            </ArrowBtn>
          </div>
          <div aria-hidden className="flex items-center gap-2">
            {offers.map((o, i) => (
              <span
                key={o.title}
                className={`h-px bg-foreground transition-[width,opacity] duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                  i === active ? "w-12 opacity-100" : "w-6 opacity-30"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

// ─── Pricing ─────────────────────────────────────────────────────────────────

const plans = {
  semester: [
    {
      name: "Semester access",
      price: 100,
      per: "per semester",
      items: ["Past papers and CATs by year and sitting", "Notes and quizzes", "Tutorials and a focus timer"],
    },
    {
      name: "Semester access with AI",
      price: 250,
      per: "per semester",
      accent: true,
      items: ["Everything in Semester access", "Model answers and topic forecasts", "Practice papers and AI marking"],
    },
  ],
  year: [
    {
      name: "Full year access",
      price: 250,
      per: "per year",
      items: ["Every semester of your year, in one payment", "Past papers and CATs by year and sitting", "Notes and quizzes, tutorials and a focus timer"],
    },
    {
      name: "Full year access with AI",
      price: 650,
      per: "per year",
      accent: true,
      items: ["Everything in Full year access", "Model answers and topic forecasts", "Practice papers and AI marking"],
    },
  ],
};

const Pricing = ({ onSelect }: { onSelect: () => void }) => {
  const [term, setTerm] = useState<keyof typeof plans>("semester");
  return (
    <section id="pricing" className="relative snap-start bg-band px-4 py-16 text-band-fg md:px-[120px] md:py-32">
      <svg aria-hidden viewBox="0 0 620 520" preserveAspectRatio="xMaxYMin slice" className="pointer-events-none absolute -top-[280px] right-0 h-[800px] w-[954px] max-w-full fill-none stroke-brand-light/30 [mask-image:linear-gradient(to_bottom,transparent,black_30%,black_50%,transparent)]" strokeWidth="1"><path d="M120 0C260 90 400 190 620 230"/><path d="M126 0C266 90 405 190 620 239"/><path d="M132 0C272 90 410 190 620 248"/><path d="M138 0C278 90 415 190 620 257"/><path d="M144 0C284 90 420 190 620 266"/><path d="M150 0C290 90 425 190 620 275"/><path d="M156 0C296 90 430 190 620 284"/><path d="M162 0C302 90 435 190 620 293"/><path d="M168 0C308 90 440 190 620 302"/><path d="M174 0C314 90 445 190 620 311"/><path d="M180 0C320 90 450 190 620 320"/><path d="M186 0C326 90 455 190 620 329"/><path d="M192 0C332 90 460 190 620 338"/><path d="M198 0C338 90 465 190 620 347"/><path d="M204 0C344 90 470 190 620 356"/><path d="M210 0C350 90 475 190 620 365"/><path d="M216 0C356 90 480 190 620 374"/><path d="M222 0C362 90 485 190 620 383"/><path d="M228 0C368 90 490 190 620 392"/><path d="M234 0C374 90 495 190 620 401"/><path d="M240 0C380 90 500 190 620 410"/><path d="M246 0C386 90 505 190 620 419"/><path d="M252 0C392 90 510 190 620 428"/><path d="M258 0C398 90 515 190 620 437"/><path d="M264 0C404 90 520 190 620 446"/><path d="M270 0C410 90 525 190 620 455"/><path d="M276 0C416 90 530 190 620 464"/><path d="M282 0C422 90 535 190 620 473"/><path d="M288 0C428 90 540 190 620 482"/><path d="M294 0C434 90 545 190 620 491"/><path d="M300 0C440 90 550 190 620 500"/><path d="M306 0C446 90 555 190 620 509"/><path d="M312 0C452 90 560 190 620 518"/><path d="M318 0C458 90 565 190 620 527"/><path d="M324 0C464 90 570 190 620 536"/><path d="M330 0C470 90 575 190 620 545"/><path d="M336 0C476 90 580 190 620 554"/><path d="M342 0C482 90 585 190 620 563"/><path d="M348 0C488 90 590 190 620 572"/><path d="M354 0C494 90 595 190 620 581"/><path d="M360 0C500 90 600 190 620 590"/><path d="M366 0C506 90 605 190 620 599"/><path d="M372 0C512 90 610 190 620 608"/><path d="M378 0C518 90 615 190 620 617"/><path d="M384 0C524 90 620 190 620 626"/><path d="M390 0C530 90 625 190 620 635"/></svg>
      <div className="relative mx-auto max-w-[1200px]">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="text-[2.125rem] font-light tracking-tight text-white md:text-6xl">Pricing</h2>
          <div role="group" aria-label="Plan length" className="flex rounded-full bg-band-raised p-1">
            {([["semester", "Semester"], ["year", "Full year"]] as const).map(([k, label]) => (
              <button
                key={k}
                type="button"
                aria-pressed={term === k}
                onClick={() => setTerm(k)}
                className={`focus-ring h-11 rounded-full px-6 text-base transition-[background-color,color] duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                  term === k ? "bg-brand-light text-band" : "text-band-muted hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </Reveal>
        <div className="mt-12 flex flex-col gap-4">
          {plans[term].map((t) => {
            return (
              <Reveal key={`${term}-${t.name}`}>
                <div
                  className={`grid gap-8 rounded-2xl p-6 md:grid-cols-2 md:p-10 ${
                    t.accent ? "bg-brand-light text-band" : "bg-card text-foreground"
                  }`}
                >
                  <div className="flex flex-col items-start gap-4">
                    <p className="text-base font-semibold">{t.name}</p>
                    <p className="flex items-baseline gap-2">
                      <span className="text-sm opacity-70">KSh</span>
                      <span className="text-[3.5rem] font-light leading-none tabular-nums md:text-6xl">{t.price}</span>
                      <span className="text-sm opacity-70">{t.per}</span>
                    </p>
                    <div aria-hidden className="hidden h-5 md:block" />
                    <button
                      onClick={onSelect}
                      className={`group focus-ring mt-2 inline-flex h-11 items-center gap-3 rounded-full py-1 pl-5 pr-1 text-sm transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98] ${
                        t.accent ? "bg-band text-white" : "border border-line-strong"
                      }`}
                    >
                      Get started
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-full transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:scale-105 ${
                          t.accent ? "bg-brand-light text-band" : "bg-band text-white"
                        }`}
                      >
                        <ArrowRight size={16} weight="light" />
                      </span>
                    </button>
                  </div>
                  <div>
                    <p className="mb-5 text-base">What's included</p>
                    <ul className="flex flex-col gap-3">
                      {t.items.map((i) => (
                        <li key={i} className="flex items-center gap-3 text-base md:text-sm">
                          <CheckCircle size={20} weight="fill" className="mt-px shrink-0" />
                          {i}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};

// ─── Page ────────────────────────────────────────────────────────────────────

const LandingPage = ({ onNavigateSignUp }: LandingPageProps) => {
  const reduce = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const [showTop, setShowTop] = useState(false);

  // Snap between sections on this page only. "proximity" so the tall sections (offers on a phone, pricing) still scroll freely.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("snap-y", "snap-proximity");
    return () => root.classList.remove("snap-y", "snap-proximity");
  }, []);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowTop(!e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="min-h-[100dvh] overflow-x-hidden bg-muted font-sans text-foreground">
      {/* Scroll-to-top, shown once the hero is out of view */}
      <motion.button
        aria-label="Scroll to top"
        onClick={() => window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })}
        initial={false}
        animate={{ opacity: showTop ? 1 : 0, y: showTop ? 0 : 16, scale: showTop ? 1 : 0.9 }}
        transition={{ duration: 0.7, ease: EASE }}
        style={{ pointerEvents: showTop ? "auto" : "none" }}
        className="fixed bottom-6 right-6 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_10px_32px_hsl(var(--ink)/0.2)] transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-0.5 active:scale-95"
      >
        <ArrowUp size={20} weight="light" />
      </motion.button>

      {/* Hero: lime page, dark-green frame, full viewport height */}
      <section id="top" ref={heroRef} className="flex snap-start h-[100dvh] min-h-[640px] bg-band p-3 md:p-5">
        <div className="relative flex w-full flex-col justify-between gap-10 md:gap-14">
          {/* Hairline border: runs half the section height, fading out */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-[2rem] border border-brand-light/40 [mask-image:linear-gradient(to_bottom,black,transparent)]" />

          {/* Nav */}
          <motion.nav
            aria-label="Main"
            initial={{ opacity: 0, y: reduce ? 0 : -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: EASE }}
            className="relative flex items-center justify-between gap-3 px-4 pt-3 md:px-8 md:pt-5"
          >
            <a href="#top" aria-label="Revision Access Point home" className="shrink-0">
              <img src={logoInk} alt="Revision Access Point" className="h-8 w-auto md:h-9" />
            </a>
            <div className="hidden items-center gap-9 text-sm text-white/90 lg:flex">
              <a href="#get" className="transition-colors duration-500 hover:text-brand-light">What we offer</a>
              <a href="#pricing" className="transition-colors duration-500 hover:text-brand-light">Pricing</a>
              <a href="#footer" className="transition-colors duration-500 hover:text-brand-light">Contact</a>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="focus-ring inline-flex h-11 items-center rounded-full border border-brand-light px-6 text-sm text-brand-light transition-[transform,background-color] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-brand-light/10 active:scale-[0.98]"
              >
                Sign in
              </Link>
            </div>
          </motion.nav>

          {/* Headline left, blurb + CTA + socials right */}
          <div className="relative grid gap-6 px-4 md:grid-cols-12 md:items-end md:gap-8 md:px-8">
            <motion.h1
              initial={{ opacity: 0, y: reduce ? 0 : 32 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.2, ease: EASE }}
              className="text-[2.5rem] font-normal leading-[1.02] tracking-tight text-white sm:text-6xl md:col-span-8 md:text-7xl xl:text-[5.5rem]"
            >
              Escape the chaos
            </motion.h1>
            <motion.div
              initial={{ opacity: 0, y: reduce ? 0 : 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.4, ease: EASE }}
              className="flex flex-col items-start gap-4 md:col-span-4 md:pb-3"
            >
              <p className="max-w-[380px] text-base text-white/80">
                Studying gets chaotic. Where are the notes? Do you have last year's paper? RAP puts them all in one place, for your exact unit.
              </p>
              <PillCta label="Get started" onClick={onNavigateSignUp} />
            </motion.div>
          </div>

          {/* Photo fills the rest of the viewport */}
          <div className="relative h-[54dvh] min-h-[200px] flex-none overflow-hidden rounded-[1.5rem] md:rounded-[2rem]">
            <motion.img
              src="/landing/hero.png"
              alt=""
              onError={(e) => (e.currentTarget.style.display = "none")}
              initial={{ scale: reduce ? 1 : 1.08 }}
              animate={{ scale: 1 }}
              transition={{ duration: 2.4, ease: EASE }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      <WhatWeOffer />

      <Pricing onSelect={onNavigateSignUp} />

      <SiteFooter showCta />
    </div>
  );
};

export default LandingPage;
