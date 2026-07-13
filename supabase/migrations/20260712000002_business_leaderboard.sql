-- ============================================================
-- Business leaderboard view (mirrored in guildwork_schema.sql).
--
-- Powers the "Guild Standings" section on the board:
--   * avg_rating / review_count — from clients' reviews of the
--     business (reviewer = the quest's client), completed quests only
--     by construction (reviews RLS only allows completed quests).
--   * jobs_claimed — quests the business picked up (claimed or
--     further along, including completed).
--   * jobs_completed — fully approved quests.
--
-- The view runs as its owner and therefore BYPASSES RLS — that is
-- deliberate: it exposes only business names and aggregate stats,
-- never quest contents or per-review data. Do not add columns that
-- leak row-level information.
-- ============================================================

create or replace view public.business_leaderboard as
select
  b.id,
  b.business_name,
  count(distinct q.id) filter (
    where q.status in ('claimed', 'in_progress', 'pending_approval', 'completed')
  ) as jobs_claimed,
  count(distinct q.id) filter (where q.status = 'completed') as jobs_completed,
  round(avg(r.rating)::numeric, 1) as avg_rating,
  count(r.id) as review_count
from public.businesses b
left join public.quests q on q.business_id = b.id
left join public.reviews r
  on r.quest_id = q.id
  and r.reviewer_id = q.client_id  -- the client's review OF the business
where b.status <> 'suspended'
group by b.id, b.business_name;

grant select on public.business_leaderboard to anon, authenticated;
