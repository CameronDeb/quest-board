-- ============================================================
-- Make the OPEN board publicly readable (mirrored in
-- guildwork_schema.sql).
--
-- Product/SEO decision: the landing page is the board, and both
-- visitors and search crawlers need to see open quests before
-- signing up. Open quests contain no contact info (title,
-- description, budget, 5-digit ZIP only — contact masking is
-- unaffected). Claimed-and-later quests remain visible to
-- participants only.
-- ============================================================

create policy "quests: anyone can read the open board"
  on public.quests for select
  to anon
  using (status = 'open');
