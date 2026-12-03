/**
 * Lets a student start again on a practice paper they handed in with nothing written.
 *
 * @param { import("knex").Knex } knex
 */
exports.up = async function (knex) {
  // SQL-BEGIN
  await knex.raw(String.raw`
-- Revision Access Point: lets a student start again on a practice paper they handed in with nothing written.
-- Run once in the Supabase SQL editor of the REVISION ACCESS POINT project, after practice_attempts.sql. Safe to re-run.
--
-- A paper can be marked once, so one that was handed in empty (for example a timed paper whose clock ran out while the student was
-- away) used to leave them with no way to answer it. restart_blank_attempt() removes the student's own attempt, and only when no
-- question has any text or photo in it, so real answers and marks can never be wiped this way. The next Start opens a fresh one.

begin;

create or replace function public.restart_blank_attempt(p_unit bigint, p_kind text, p_serial integer)
returns boolean
language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  delete from public.practice_attempts a
  where a.user_uuid = auth.uid() and a.unit_id = p_unit and a.kind = p_kind and a.paper_serial = p_serial
    and not exists (
      select 1 from jsonb_each(a.answers) e
      where btrim(coalesce(e.value->>'text', '')) <> ''
         or jsonb_array_length(coalesce(e.value->'files', '[]'::jsonb)) > 0
    );
  get diagnostics n = row_count;
  return n > 0;
end $$;

revoke all on function public.restart_blank_attempt(bigint, text, integer) from public, anon;
grant execute on function public.restart_blank_attempt(bigint, text, integer) to authenticated;

commit;

  `);
  // SQL-END
};

exports.down = async function (knex) {
  await knex.raw('drop function if exists public.restart_blank_attempt(bigint, text, integer)');
};
