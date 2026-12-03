/**
 * The full-year pass: adds `term` to subscriptions and pending payments. One year payment becomes three semester rows.
 *
 * @param { import("knex").Knex } knex
 */
exports.up = async function (knex) {
  // SQL-BEGIN
  await knex.raw(String.raw`
-- Revision Access Point: the full-year pass. One payment opens semesters 1, 2 and 3 of a year of study for twelve months.
-- Run once in the Supabase SQL editor of the REVISION ACCESS POINT project, after pricing_tiers.sql. Safe to re-run.
--
--   subscriptions.term       'semester' (one semester, six months) or 'year' (the callback writes one row per semester, all
--                            sharing the same payment_ref and a twelve-month end_date).
--   pending_payments.term    which of the two the student chose at checkout.
--
-- The student chooses which semesters (any of 1, 2 and 3) the year pass opens; the price is the same for one, two or three.
--
-- Revenue: the whole payment is recorded on the semester 1 row. Semesters 2 and 3 carry an amount of 0, so earnings are not
-- counted three times. split_subscription() needs no change: it already splits whatever amount the row carries.
--
-- The prices are still NOT here. Besides PRICE_ACCESS and PRICE_AI (semester), set the year prices as Supabase secrets:
--   supabase secrets set PRICE_YEAR_ACCESS=250 PRICE_YEAR_AI=400
-- PRICE_YEAR_AI is the AI add-on on top of the year access price (250 + 400 = 650). Until both are set, the year pass is
-- not offered and semester passes carry on as before.

begin;

alter table public.subscriptions
  add column if not exists term text not null default 'semester';
alter table public.subscriptions drop constraint if exists subscriptions_term_check;
alter table public.subscriptions add constraint subscriptions_term_check check (term in ('semester', 'year'));

alter table public.pending_payments
  add column if not exists term text not null default 'semester',
  add column if not exists semesters smallint[];   -- year pass only: the semesters (1 to 3) the student chose
alter table public.pending_payments drop constraint if exists pending_payments_term_check;
alter table public.pending_payments add constraint pending_payments_term_check check (term in ('semester', 'year'));

commit;

  `);
  // SQL-END
};

exports.down = async function (knex) {
  await knex.raw('alter table public.subscriptions drop constraint if exists subscriptions_term_check');
  await knex.raw('alter table public.pending_payments drop constraint if exists pending_payments_term_check');
  await knex.raw('alter table public.subscriptions drop column if exists term');
  await knex.raw('alter table public.pending_payments drop column if exists term, drop column if exists semesters');
};
