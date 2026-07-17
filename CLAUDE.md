# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Guildwork — a quest-board marketplace for local services (detailing, photography, landscaping, cleaning, handyman, pet care) in Tucson, AZ. Clients post "quests" with a bounty; verified businesses claim them; payment is held in escrow and released (minus a 10% platform fee) when both sides approve.

Two source-of-truth documents:

- [guildwork_schema.sql](guildwork_schema.sql) — Postgres schema + RLS policies for Supabase, with server-side transition notes at the bottom. Read this before touching anything data- or payment-related.
- [guildwork-reference-v2.html](guildwork-reference-v2.html) — static design reference for the quest board UI (self-contained HTML, open in a browser).

## Stack

- **Next.js 16 (App Router, Turbopack)** deployed on **Vercel** — see AGENTS.md: this Next.js version may differ from training data; docs ship in `node_modules/next/dist/docs/`. Notably: `cookies()`/`params`/`searchParams` are async-only, and `middleware.ts` is now `proxy.ts` (Node runtime).
- **Supabase** — auth, Postgres, Realtime (for in-app quest chat), via `@supabase/ssr`
- **Stripe Connect Express** — separate charges and transfers (escrow model)

## Commands

- `npm run dev` — dev server on :3000 (Turbopack)
- `npm run build` — production build (also typechecks)
- `npx tsc --noEmit` — typecheck only
- `npx eslint src` — lint (`next lint` no longer exists in Next 16)

No test framework is set up yet. Copy `.env.example` to `.env.local` to connect Supabase/Stripe; without env vars the board renders seed data and the proxy skips session refresh.

Known dev-server quirk (seen twice): after certain file changes the Turbopack dev cache goes stale and every route except `/` starts returning 404 (or errors reference file contents that no longer exist). Fix: stop the dev server, delete `.next`, restart.

## Layout

- `supabase/migrations/` — SQL migrations. The initial migration mirrors [guildwork_schema.sql](guildwork_schema.sql); keep the two in sync. Note: **open quests are publicly readable** (anon RLS policy) — a deliberate landing-page/SEO decision; open quests hold no contact info.
- `src/app/` — routes. `page.tsx` is the quest board (server component; falls back to `src/lib/seed-quests.ts` when Supabase isn't configured — "demo mode"). `/quests` is the signed-in "My Quests" view (posted + claimed). `/login`, `/reset-password`, and `/onboard/business` are neutral-styled auth/onboarding pages; signup role (client|business) travels in auth metadata and the `handle_new_user` trigger writes it to `profiles.role`. Password reset uses the PKCE recovery flow: the email link must be opened in the requesting browser; `/reset-password` exchanges the code and calls `updateUser`. Favicon/OG images are code-generated (`icon.tsx`, `apple-icon.tsx`, `opengraph-image.tsx` via `ImageResponse`).
- `src/app/blog/` — "Guild Notes", the SEO content layer: static Tucson-focused posts defined in `src/lib/blog-posts.ts` (add a post there and it appears on /blog and in the sitemap automatically). `sitemap.ts`/`robots.ts` + JSON-LD depend on `NEXT_PUBLIC_SITE_URL` (`src/lib/site.ts`) — set it in Vercel.
- `src/app/actions.ts` — server actions: `postQuest` (session client, RLS-enforced insert) and `claimQuest` (service-role conditional update `where status='open'`; no payment yet — the PaymentIntent step slots in front of the same conditional update later).
- `src/components/QuestBoardPage.tsx` — the board UI (client component: filters, claim/post modals). In live mode it renders server props and refreshes after actions; local state mutations exist only for demo mode.
- `src/lib/supabase/` — three clients with distinct trust levels: `client.ts` (browser, anon), `server.ts` (server, anon + session cookies), `admin.ts` (service-role, RLS bypass — server routes only, guarded by `server-only`).
- `src/lib/stripe.ts` — server-only Stripe client + fee math (`transferAmountCents`).
- `src/lib/database.types.ts` — hand-written types mirroring the SQL schema; regenerate with `supabase gen types` once a project is connected. Table row types must stay `type` aliases (not `interface`) or supabase-js query inference collapses to `never`.
- `src/proxy.ts` — Supabase session refresh on every request.

## Payment / escrow architecture

This is the core of the product; get it right.

- **Separate charges and transfers**: the client is charged when a business claims their quest; funds sit on the **platform balance** (escrow). When both sides approve completion, a Transfer of `budget_cents - round(budget_cents * 0.10)` is sent to the business's connected account, with `source_transaction` set to the charge.
- Quest lifecycle (the `quest_status` enum): `open → claimed → in_progress → pending_approval → completed`, with `cancelled` reachable from `open`/`claimed` (full refund — the client's "escape hatch") or via support. Once the business starts work (`in_progress`), the client can no longer self-serve cancel.
- **Claim is race-prone**: create + confirm the PaymentIntent first, then do a single conditional update (`... where id = $quest and status = 'open'`); if 0 rows update, someone else claimed it — cancel/refund the PaymentIntent. See the transition notes in the schema.
- **All status transitions (claim, cancel, start, approve) happen in server routes using the `service_role` key**, because each pairs with a Stripe call and must be atomic. RLS deliberately gives browser clients read access plus narrow writes only — there is no client-side path to change status, `business_id`, or any Stripe field.
- Businesses onboard via Stripe Connect Express. The `account.updated` webhook syncs `charges_enabled`/`payouts_enabled`; `business.status` flips to `approved` only after manual review and both flags are true.

### Hard rules (never violate)

- **Never store card data.** Card details live only in Stripe.
- **All money amounts are cents, as integers** (`budget_cents`, fee math with `round()`). No floats, no dollar-denominated columns.
- **All Stripe calls are server-side only.** No Stripe secret usage in client components; publishable key + Stripe.js elements only in the browser.
- **RLS enabled on every table**, with policies written before the table is used. Follow the existing pattern: broad authenticated reads where safe, narrow inserts pinned to `auth.uid()`, no client update path for server-owned fields.

## Privacy / contact masking

- `profiles` intentionally holds **no email or phone** — contact info stays in `auth.users` and is revealed by a server route only after a quest is claimed and paid (specifically at "start work").
- Until then, parties communicate through in-app chat (`messages`, over Supabase Realtime). Messages that trip a contact-info regex get `flagged = true`. Chat inserts are only allowed while the quest is active (`claimed`/`in_progress`/`pending_approval`).

## Design

Two distinct visual registers:

- **Quest board / browsing**: the original dark wood + parchment palette (dark wood page/header/board panel, parchment gradient cards, brass/wax/pine accents — `globals.css` variables; fonts `Alegreya` + `Alegreya Sans SC`) with cleaned-up structure. The flavor lives in the *copy* (quests, bounties, guild fee, Guild Standings) and the wax-seal marks. Deliberately retired — don't reintroduce: the blackletter font (Pirata One), torn parchment edges, tilted cards, pushpins. [guildwork-reference-v2.html](guildwork-reference-v2.html) is the original mock kept for layout/content reference; `globals.css` is the styling source of truth.
- **Payment and onboarding screens** (checkout, Stripe Connect onboarding, auth, anything money-related): **clean and neutral** — plain Tailwind, no board theming. Trust matters more than flavor here.
