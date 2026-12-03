/**
 * The prices, in whole Kenyan shillings, from Supabase secrets:
 *   supabase secrets set PRICE_ACCESS=100 PRICE_AI=150                 # one semester: access, and the AI add-on on top (100 + 150 = 250)
 *   supabase secrets set PRICE_YEAR_ACCESS=250 PRICE_YEAR_AI=400       # full year: access, and the AI add-on on top (250 + 400 = 650)
 * They are read here and nowhere in the browser, so the amount charged can never be chosen by the client.
 * The year prices are optional: until both are set the year pass is simply not offered.
 */
export interface Prices { access: number; ai: number; yearAccess: number | null; yearAi: number | null }

const read = (name: string) => {
  const n = Number(Deno.env.get(name));
  if (!Number.isInteger(n) || n <= 0) throw new Error(`${name} is not set to a whole number above 0`);
  return n;
};
const readOptional = (name: string) => (Deno.env.get(name) ? read(name) : null);

export const getPrices = (): Prices => {
  const yearAccess = readOptional("PRICE_YEAR_ACCESS");
  const yearAi = readOptional("PRICE_YEAR_AI");
  const both = yearAccess !== null && yearAi !== null; // half a year price is no price
  return { access: read("PRICE_ACCESS"), ai: read("PRICE_AI"), yearAccess: both ? yearAccess : null, yearAi: both ? yearAi : null };
};

/** The semesters a full-year pass opens for its year of study. */
export const YEAR_SEMESTERS = [1, 2, 3];
