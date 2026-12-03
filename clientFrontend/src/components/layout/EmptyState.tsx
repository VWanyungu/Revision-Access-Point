import type { ReactNode } from "react";

interface Props {
  title: string;
  message: ReactNode;
  /** Buttons under the text, usually one InkButton. */
  children?: ReactNode;
  className?: string;
  /** One card and tighter spacing, for an empty tab or section inside a page that is not itself empty. */
  compact?: boolean;
}

const bar = "h-2.5 rounded-full bg-field-strong/70";

/** A placeholder card: the same skeleton as a real item, drawn in grey so the empty list still shows its shape. */
const Ghost = ({ className = "" }: { className?: string }) => (
  <div className={`w-full shrink-0 overflow-hidden rounded-2xl bg-surface ring-1 ring-line ${className}`} aria-hidden>
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-center gap-3">
        <span className="size-9 shrink-0 rounded-full bg-field" />
        <div className="flex flex-1 flex-col gap-2"><span className={`${bar} w-2/5`} /><span className={`${bar} w-3/5`} /></div>
      </div>
      <div className="flex flex-col gap-2"><span className={`${bar} w-full`} /><span className={`${bar} w-4/5`} /></div>
    </div>
    <div className="flex items-center gap-2 bg-field/60 px-4 py-2.5">
      <span className={`${bar} w-1/3`} />
      <span className="ml-auto size-5 rounded-md bg-field-strong/70" />
      <span className="size-5 rounded-md bg-field-strong/70" />
    </div>
  </div>
);

/**
 * The one empty state: a faded row of placeholder cards, then what is missing and what to do about it.
 * Use it wherever a list or section has nothing in it yet; a failed request is LoadFailed, not this.
 */
const EmptyState = ({ title, message, children, className = "", compact }: Props) => (
  <div className={`mx-auto flex w-full max-w-3xl flex-col items-center text-center ${compact ? "py-6" : "px-5 py-12 md:py-16"} ${className}`}>
    <div
      className="flex w-full items-center justify-center gap-4 [mask-image:linear-gradient(to_right,transparent,black_28%,black_72%,transparent)]"
      aria-hidden
    >
      {!compact && <Ghost className="max-md:hidden max-w-[260px] scale-95 opacity-60" />}
      <Ghost className={`shadow-float ${compact ? "max-w-[240px]" : "max-w-[300px]"}`} />
      {!compact && <Ghost className="max-md:hidden max-w-[260px] scale-95 opacity-60" />}
    </div>
    <h2 className="mt-8 text-lg font-medium text-ink">{title}</h2>
    <p className="mt-2 max-w-md text-base text-ink-muted">{message}</p>
    {children && <div className="mt-6 flex flex-wrap items-center justify-center gap-2">{children}</div>}
  </div>
);

export default EmptyState;
