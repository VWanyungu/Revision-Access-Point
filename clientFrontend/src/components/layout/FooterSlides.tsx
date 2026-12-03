import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { Quotes } from "@phosphor-icons/react";
import { EASE } from "./Reveal";

const TAGLINE = "Real past papers, for your exact unit and semester.";

// TODO: placeholder copy. Replace with real student quotes (and attributions they agreed to) before launch.
const TESTIMONIALS = [
  {
    quote: "Last year's paper and its model answers were in one place. No more digging through group chats the night before a CAT.",
    who: "Year 3 student",
    detail: "Computer Science",
  },
  {
    quote: "The unit quizzes showed me what I had actually missed, so I knew what to revise first.",
    who: "Year 2 student",
    detail: "Business Information Technology",
  },
  {
    quote: "I open a paper and the focus timer keeps running. It made long revision nights easier to get through.",
    who: "Year 4 student",
    detail: "Project Management",
  },
];

const COUNT = TESTIMONIALS.length + 1; // slide 0 is the blue tagline card
const HOLD_MS = 5500;

/** The footer's blue card, which swipes up through student quotes and back to itself. */
const FooterSlides = () => {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  // Auto-advance only while on screen and not hovered or focused. Reduced motion: manual only.
  useEffect(() => {
    if (!visible || paused || reduce) return;
    const t = setTimeout(() => setI((n) => (n + 1) % COUNT), HOLD_MS);
    return () => clearTimeout(t);
  }, [i, visible, paused, reduce]);

  const t = i > 0 ? TESTIMONIALS[i - 1] : null;

  return (
    <div
      ref={ref}
      role="group"
      aria-roledescription="carousel"
      aria-label="What students say"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative min-h-[344px] overflow-hidden rounded-3xl bg-brand-solid"
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={i}
          initial={reduce ? { opacity: 0 } : { y: "100%" }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduce ? { opacity: 0 } : { y: "-100%" }}
          transition={{ duration: 0.9, ease: EASE }}
          className={`absolute inset-0 flex flex-col p-6 ${t ? "justify-between bg-card text-brand" : "justify-end bg-brand-solid"}`}
        >
          {t ? (
            <>
              <Quotes size={40} weight="fill" aria-hidden />
              <blockquote className="text-lg leading-snug">{t.quote}</blockquote>
              <div>
                <p className="text-base font-semibold">{t.who}</p>
                <p className="text-sm">{t.detail}</p>
              </div>
            </>
          ) : (
            <p className="text-[1.25rem] font-medium text-white md:text-xl">{TAGLINE}</p>
          )}
        </motion.div>
      </AnimatePresence>

      <div className={`absolute right-5 top-5 flex transition-colors duration-700 ${t ? "text-brand" : "text-white"}`}>
        {Array.from({ length: COUNT }, (_, n) => (
          <button
            key={n}
            aria-label={n === 0 ? "Show tagline" : `Show quote ${n}`}
            aria-current={n === i}
            onClick={() => setI(n)}
            className="focus-ring flex h-6 w-6 items-center justify-center rounded-full"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full bg-current transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                n === i ? "scale-125 opacity-100" : "opacity-30"
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
};

export default FooterSlides;
