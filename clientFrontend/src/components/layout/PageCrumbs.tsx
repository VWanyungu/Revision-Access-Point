import { useEffect, useRef, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft } from "@phosphor-icons/react";
import { supabase } from "@/database/supabase";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

export interface Crumb { label: string; onClick?: () => void }

interface Props {
  /** Back button target (where the user came from). Without it the button is left out. */
  onHome?: () => void;
  /** Ancestors. A crumb without `onClick` is plain text. */
  trail: Crumb[];
  /** The page you are on, in the accent colour. */
  current: string;
  /** Optional trailing slot, e.g. a countdown. */
  right?: ReactNode;
  /** Start the trail with "My units > unit", for pages inside a unit. */
  inUnit?: boolean;
  /** Width and side padding of the host page's content, so the trail lines up with it. */
  className?: string;
}

const EASE = [0.32, 0.72, 0, 1] as const;
const crumb = "block max-w-[12rem] truncate rounded-full px-2.5 py-1.5 text-sm md:max-w-[16rem]";

/** Breadcrumb that sits at the top of a page's content, left-aligned with it: back button, then crumb / crumb / current page. */
const PageCrumbs = ({ onHome, trail, current, right, inUnit, className = "max-w-3xl px-4 md:px-8" }: Props) => {
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const listRef = useRef<HTMLOListElement>(null);
  // The selected unit is saved by the unit picker; the name comes from the unit page's cached query.
  const unitId = inUnit ? (() => { try { return Number(JSON.parse(localStorage.getItem("resourceSelection") || "null")?.unit) || 0; } catch { return 0; } })() : 0;
  const { data: unitMeta } = useQuery({
    queryKey: ["unit-meta", unitId],
    queryFn: async () => {
      const { data, error } = await supabase.from("units").select("name, code, year_of_study, semester_of_study, departments(name)").eq("id", unitId).maybeSingle();
      return error ? null : (data as unknown as { name: string } | null);
    },
    enabled: !!unitId,
  });
  const full: Crumb[] = inUnit
    ? [{ label: "My units", onClick: () => navigate("/app") }, { label: unitMeta?.name ?? "Unit", onClick: () => navigate("/app") }, ...trail]
    : trail;
  // On a narrow screen the trail scrolls sideways; keep the current page in view.
  useEffect(() => { listRef.current?.scrollTo({ left: listRef.current.scrollWidth }); }, [full.length, unitMeta?.name, current]);

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: EASE }}
      className={`mx-auto w-full pt-6 font-geist md:pt-8 ${className}`}
    >
      <Breadcrumb className="flex items-center gap-3">
        {onHome && (
          // Nested ring: a hairline shell around a soft core, so the button reads as one machined piece.
          <button
            type="button"
            onClick={onHome}
            aria-label="Back"
            className="group shrink-0 rounded-full p-1 ring-1 ring-line transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.96]"
          >
            <span className="flex size-9 items-center justify-center rounded-full bg-field text-ink transition-colors duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:bg-field-strong md:size-8">
              <ArrowLeft size={16} className="transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:-translate-x-0.5" />
            </span>
          </button>
        )}
        <BreadcrumbList ref={listRef} className="no-scrollbar min-w-0 flex-1 flex-nowrap gap-0.5 overflow-x-auto text-ink-muted sm:gap-0.5">
          {full.map((c, i) => (
            <BreadcrumbItem key={i} className="min-w-0 shrink-0 gap-0.5">
              {c.onClick ? (
                <BreadcrumbLink asChild>
                  <button type="button" onClick={c.onClick} className={`${crumb} transition-colors duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-field hover:text-ink`}>{c.label}</button>
                </BreadcrumbLink>
              ) : (
                <span className={crumb}>{c.label}</span>
              )}
              <BreadcrumbSeparator className="px-0.5 text-ink-muted/50">/</BreadcrumbSeparator>
            </BreadcrumbItem>
          ))}
          <BreadcrumbItem className="shrink-0">
            <BreadcrumbPage className={`${crumb} bg-field font-medium text-brand`}>{current}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
        {right}
      </Breadcrumb>
    </motion.div>
  );
};

export default PageCrumbs;
