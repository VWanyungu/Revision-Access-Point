import { useQuery } from "@tanstack/react-query";
import { callFunction } from "./callFunction";

/** Semester prices, and the full-year prices (null until the server has them, so the year pass is hidden). `ai` and `yearAi` are add-ons on top of access. */
export interface Prices { access: number; ai: number; yearAccess: number | null; yearAi: number | null }

/** What the tiers cost, from the same secrets that set the amount charged. */
export const usePrices = () =>
  useQuery({ queryKey: ["prices"], queryFn: () => callFunction<Prices>("pricing", {}), staleTime: 10 * 60 * 1000, retry: 1 });

export const ksh = (n: number) => `KSh ${n.toLocaleString("en-KE")}`;
