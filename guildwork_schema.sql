-- ============================================================
-- GUILDWORK — initial schema + RLS
-- Quest-board marketplace: clients post quests, verified
-- businesses claim them, payment held in escrow via Stripe
-- Connect (separate charges & transfers), 10% platform fee.
--
-- Flow encoded in quest_status:
--   open             client posted, unclaimed, editable, free to delete
--   claimed          business claimed; client's payment CAPTURED into
--                    platform balance. Client may cancel here for a
--                    full refund (the "escape hatch").
--   in_progress      business pressed "Start work". Client can no
--                    longer self-serve cancel; disputes go to support.
--   pending_approval one side has marked complete; waiting on the other.
--   completed        both approved -> Transfer (bounty - 10%) sent to
--                    the business's connected account.
--   cancelled        refunded (from open/claimed) or resolved by support.
--
-- IMPORTANT ARCHITECTURE RULE: all status transitions (claim, start,
-- approve, cancel) happen in server routes using the service_role key,
-- because each one pairs with a Stripe call and must be atomic.
-- RLS below deliberately gives browser clients READ access + narrow
-- writes only. There is NO client-side policy for status changes.
-- ============================================================

-- ---------- Enums ----------
create type user_role as enum ('client', 'business');

create type business_status as enum ('pending', 'approved', 'suspended');

create type quest_status as enum (
  'open', 'claimed', 'in_progress', 'pending_approval', 'completed', 'cancelled'
);

create type quest_category as enum (
  'detailing', 'photography', 'landscaping', 'cleaning', 'handyman', 'pet_care'
);

-- ---------- profiles ----------
-- One row per auth user. NO email/phone stored here on purpose:
-- contact info lives in auth.users and is only revealed by a server
-- route after a quest is claimed + paid (contact masking).
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  role         user_role not null default 'client',
  display_name text not null default 'New member',
  created_at   timestamptz not null default now()
);

-- Auto-create a profile on signup. Role comes from signup metadata
-- (guarded: anything other than 'business' becomes 'client').
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', 'New member'),
    (case when new.raw_user_meta_data ->> 'role' = 'business'
          then 'business' else 'client' end)::user_role
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- businesses ----------
create table public.businesses (
  id                uuid primary key default gen_random_uuid(),
  profile_id        uuid not null unique references public.profiles (id) on delete cascade,
  business_name     text not null,
  status            business_status not null default 'pending',
  categories        quest_category[] not null default '{}',
  service_zips      text[] not null default '{}',
  -- Stripe Connect (written ONLY by server routes / webhooks):
  stripe_account_id text unique,
  charges_enabled   boolean not null default false,
  payouts_enabled   boolean not null default false,
  created_at        timestamptz not null default now()
);

-- ---------- quests ----------
create table public.quests (
  id                   uuid primary key default gen_random_uuid(),
  client_id            uuid not null references public.profiles (id) on delete cascade,
  business_id          uuid references public.businesses (id),
  title                text not null check (char_length(title) between 4 and 120),
  category             quest_category not null,
  description          text not null default '',
  budget_cents         integer not null check (budget_cents >= 2000),  -- $20 min
  zip                  text not null check (zip ~ '^[0-9]{5}$'),
  status               quest_status not null default 'open',
  -- Stripe references (server-written only):
  payment_intent_id    text,
  transfer_id          text,
  refund_id            text,
  -- Lifecycle timestamps (server-written only):
  claimed_at           timestamptz,
  work_started_at      timestamptz,
  client_approved_at   timestamptz,
  business_approved_at timestamptz,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  -- A claimed-or-later quest must have a business attached:
  constraint business_required check (
    status = 'open' or status = 'cancelled' or business_id is not null
  )
);

create index quests_board_idx    on public.quests (status, category, created_at desc);
create index quests_client_idx   on public.quests (client_id);
create index quests_business_idx on public.quests (business_id);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger quests_touch
  before update on public.quests
  for each row execute function public.touch_updated_at();

-- ---------- messages (masked in-app chat) ----------
create table public.messages (
  id         uuid primary key default gen_random_uuid(),
  quest_id   uuid not null references public.quests (id) on delete cascade,
  sender_id  uuid not null references public.profiles (id),
  body       text not null check (char_length(body) between 1 and 2000),
  flagged    boolean not null default false,  -- set true when contact-info regex trips
  created_at timestamptz not null default now()
);

create index messages_quest_idx on public.messages (quest_id, created_at);

-- ---------- reviews (Phase 3, table ready now) ----------
create table public.reviews (
  id          uuid primary key default gen_random_uuid(),
  quest_id    uuid not null references public.quests (id) on delete cascade,
  reviewer_id uuid not null references public.profiles (id),
  rating      integer not null check (rating between 1 and 5),
  body        text not null default '' check (char_length(body) <= 1500),
  created_at  timestamptz not null default now(),
  unique (quest_id, reviewer_id)  -- one review per side per quest
);

-- ============================================================
-- Helper: is the current user a participant in this quest?
-- SECURITY DEFINER so messages policies don't recurse through
-- quests RLS.
-- ============================================================
create or replace function public.is_quest_participant(q_id uuid)
returns boolean
language sql
security definer set search_path = public
stable
as $$
  select exists (
    select 1
    from public.quests q
    left join public.businesses b on b.id = q.business_id
    where q.id = q_id
      and (q.client_id = auth.uid() or b.profile_id = auth.uid())
  );
$$;

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table public.profiles   enable row level security;
alter table public.businesses enable row level security;
alter table public.quests     enable row level security;
alter table public.messages   enable row level security;
alter table public.reviews    enable row level security;

-- ---------- profiles ----------
-- Any signed-in user may read display names (needed to render the
-- board and chat). Safe because profiles holds no contact info.
create policy "profiles: authenticated can read"
  on public.profiles for select
  to authenticated
  using (true);

create policy "profiles: user updates own"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- ---------- businesses ----------
-- Everyone signed in can see approved businesses (board, reviews).
create policy "businesses: read approved"
  on public.businesses for select
  to authenticated
  using (status = 'approved' or profile_id = auth.uid());

-- A user may create their own business row (starts as 'pending';
-- only server routes/webhooks may flip status or Stripe fields —
-- there is intentionally no UPDATE policy here).
create policy "businesses: create own, pending only"
  on public.businesses for insert
  to authenticated
  with check (
    profile_id = auth.uid()
    and status = 'pending'
    and stripe_account_id is null
    and charges_enabled = false
    and payouts_enabled = false
  );

-- ---------- quests ----------
-- Read: the open board is PUBLIC (landing page + SEO; open quests
-- hold no contact info). Claimed-and-later quests are visible to
-- participants only.
create policy "quests: anyone can read the open board"
  on public.quests for select
  to anon
  using (status = 'open');

create policy "quests: read board or own"
  on public.quests for select
  to authenticated
  using (
    status = 'open'
    or client_id = auth.uid()
    or business_id in (select id from public.businesses where profile_id = auth.uid())
  );

-- Insert: clients post their own quests, which must start clean.
create policy "quests: client posts own"
  on public.quests for insert
  to authenticated
  with check (
    client_id = auth.uid()
    and status = 'open'
    and business_id is null
    and payment_intent_id is null
    and transfer_id is null
  );

-- Update: client may edit title/description/budget/zip while the
-- quest is still open. WITH CHECK pins status/business so a client
-- cannot self-claim or self-complete. All real transitions happen
-- server-side with service_role (bypasses RLS).
create policy "quests: client edits own while open"
  on public.quests for update
  to authenticated
  using (client_id = auth.uid() and status = 'open')
  with check (
    client_id = auth.uid()
    and status = 'open'
    and business_id is null
    and payment_intent_id is null
  );

-- Delete: client may delete an unclaimed quest.
create policy "quests: client deletes own while open"
  on public.quests for delete
  to authenticated
  using (client_id = auth.uid() and status = 'open');

-- ---------- messages ----------
-- Only participants can read the thread.
create policy "messages: participants read"
  on public.messages for select
  to authenticated
  using (public.is_quest_participant(quest_id));

-- Only participants can write, only as themselves, and only while
-- the quest is in an active (claimed -> pending_approval) state.
create policy "messages: participants write during active quest"
  on public.messages for insert
  to authenticated
  with check (
    sender_id = auth.uid()
    and public.is_quest_participant(quest_id)
    and exists (
      select 1 from public.quests q
      where q.id = quest_id
        and q.status in ('claimed', 'in_progress', 'pending_approval')
    )
  );

-- ---------- reviews ----------
create policy "reviews: authenticated read"
  on public.reviews for select
  to authenticated
  using (true);

create policy "reviews: participants review completed quests"
  on public.reviews for insert
  to authenticated
  with check (
    reviewer_id = auth.uid()
    and public.is_quest_participant(quest_id)
    and exists (
      select 1 from public.quests q
      where q.id = quest_id and q.status = 'completed'
    )
  );

-- ============================================================
-- Business leaderboard ("Guild Standings"): aggregate-only view.
-- Runs as owner and BYPASSES RLS — deliberate; it exposes only
-- business names + aggregate stats. Do not add columns that leak
-- row-level information.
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

-- ============================================================
-- SERVER-SIDE TRANSITION NOTES (implement as API routes using the
-- service_role key — Phase 2 pairs these with Stripe calls):
--
-- CLAIM (business): single conditional update to prevent double-claim:
--   update quests set status='claimed', business_id=$biz,
--     claimed_at=now(), payment_intent_id=$pi
--   where id=$quest and status='open';
--   -> if 0 rows updated, someone claimed it first: abort + cancel PI.
--   Sequence: create+confirm PaymentIntent (client's saved card,
--   off_session or a checkout step) FIRST, then run this update;
--   if the update loses the race, refund/cancel the PaymentIntent.
--
-- CANCEL (client escape hatch): allowed while status in
--   ('open','claimed'). If 'claimed': stripe.refunds.create on the
--   PaymentIntent, then set status='cancelled', refund_id.
--
-- START WORK (business): claimed -> in_progress, work_started_at=now().
--   Closes the free-cancel window. Also the point where the server
--   reveals contact info to both parties.
--
-- APPROVE (either side): sets client_approved_at or
--   business_approved_at; when both are set -> status='completed',
--   stripe.transfers.create({
--     amount: budget_cents - round(budget_cents * 0.10),
--     destination: business.stripe_account_id,
--     source_transaction: <charge id from the PaymentIntent>
--   }) -> store transfer_id.
--
-- WEBHOOK account.updated: sync charges_enabled / payouts_enabled;
--   flip business.status to 'approved' only after your manual review
--   AND both flags are true.
-- ============================================================
