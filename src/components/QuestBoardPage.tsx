"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type {
  LeaderboardEntry,
  QuestCategory,
  UserRole,
} from "@/lib/database.types";
import { CATEGORIES, CATEGORY_LABELS } from "@/lib/categories";
import { formatUsd } from "@/lib/money";
import type { BoardQuest } from "@/lib/seed-quests";
import { claimQuest, postQuest } from "@/app/actions";
import { createClient } from "@/lib/supabase/client";

const FEE_RATE = 0.1; // display only — authoritative fee math lives server-side

export interface Viewer {
  id: string;
  displayName: string;
  role: UserRole;
  hasBusiness: boolean;
}

type BudgetFilter = "all" | "0-10000" | "10000-30000" | "30000-999999";
type SortBy = "new" | "high" | "low";
type ModalId = "claim" | "post" | "business" | null;

function ago(hours: number) {
  if (hours < 1) return "just now";
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

const MEDALS = ["🥇", "🥈", "🥉"];

function medal(i: number) {
  return MEDALS[i] ?? `${i + 1}.`;
}

export default function QuestBoardPage({
  initialQuests,
  viewer,
  leaderboard,
  live,
  loadError = false,
}: {
  initialQuests: BoardQuest[];
  viewer: Viewer | null;
  leaderboard: LeaderboardEntry[];
  live: boolean;
  loadError?: boolean;
}) {
  const router = useRouter();
  // Live mode renders straight from server data (router.refresh() after
  // post/claim delivers new props); local state exists only for demo mode.
  const [localQuests, setLocalQuests] = useState(initialQuests);
  const quests = live ? initialQuests : localQuests;
  const [activeCat, setActiveCat] = useState<QuestCategory | "all">("all");
  const [search, setSearch] = useState("");
  const [budget, setBudget] = useState<BudgetFilter>("all");
  const [sortBy, setSortBy] = useState<SortBy>("new");
  const [openModal, setOpenModal] = useState<ModalId>(null);
  const [claimTarget, setClaimTarget] = useState<BoardQuest | null>(null);
  const [pending, setPending] = useState(false);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Post-quest form
  const [pTitle, setPTitle] = useState("");
  const [pCat, setPCat] = useState<QuestCategory>("detailing");
  const [pBudget, setPBudget] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pZip, setPZip] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenModal(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  function showToast(msg: string) {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3400);
  }

  const visible = useMemo(() => {
    const q = search.toLowerCase();
    let list = quests.filter(
      (x) =>
        (activeCat === "all" || x.category === activeCat) &&
        (x.title.toLowerCase().includes(q) ||
          x.description.toLowerCase().includes(q)),
    );
    if (budget !== "all") {
      const [lo, hi] = budget.split("-").map(Number);
      list = list.filter((x) => x.budget_cents >= lo && x.budget_cents <= hi);
    }
    if (sortBy === "high") {
      list = [...list].sort((a, b) => b.budget_cents - a.budget_cents);
    } else if (sortBy === "low") {
      list = [...list].sort((a, b) => a.budget_cents - b.budget_cents);
    } else {
      list = [...list].sort((a, b) => a.postedHoursAgo - b.postedHoursAgo);
    }
    return list;
  }, [quests, activeCat, search, budget, sortBy]);

  async function handleSignOut() {
    await createClient().auth.signOut();
    router.refresh();
  }

  function openClaim(quest: BoardQuest) {
    if (live && !viewer) {
      router.push("/login");
      return;
    }
    setClaimTarget(quest);
    setOpenModal("claim");
  }

  async function confirmClaim() {
    if (!claimTarget) return;

    if (!live) {
      // Demo mode (no Supabase configured): purely local.
      setOpenModal(null);
      showToast(
        `Quest claimed. ${formatUsd(claimTarget.budget_cents)} is now held in escrow. Open the quest chat to coordinate.`,
      );
      setLocalQuests((qs) => qs.filter((x) => x.id !== claimTarget.id));
      return;
    }

    setPending(true);
    const result = await claimQuest(claimTarget.id);
    setPending(false);
    setOpenModal(null);
    showToast(result.message);
    if (result.ok) router.refresh();
  }

  function openPost() {
    if (live && !viewer) {
      router.push("/login");
      return;
    }
    setOpenModal("post");
  }

  async function submitPost() {
    const title = pTitle.trim();
    const dollars = parseInt(pBudget, 10);
    if (!title || !dollars || dollars < 20) {
      showToast("A quest needs a title and a bounty of at least $20.");
      return;
    }
    if (live && !/^[0-9]{5}$/.test(pZip)) {
      showToast("Enter a 5-digit ZIP code.");
      return;
    }

    if (!live) {
      setLocalQuests((qs) => [
        {
          id: `local-${Date.now()}`,
          title,
          category: pCat,
          description: pDesc.trim() || "Details to be discussed in guild chat.",
          budget_cents: dollars * 100,
          loc: pZip ? `ZIP ${pZip}` : "Nearby",
          postedHoursAgo: 0,
        },
        ...qs,
      ]);
    } else {
      setPending(true);
      const result = await postQuest({
        title,
        category: pCat,
        description: pDesc.trim(),
        budgetCents: dollars * 100,
        zip: pZip,
      });
      setPending(false);
      showToast(result.message);
      if (!result.ok) return;
      router.refresh();
    }

    setPTitle("");
    setPBudget("");
    setPDesc("");
    setPZip("");
    setOpenModal(null);
    setActiveCat("all");
    if (!live) {
      showToast("Quest posted. Payment is only collected once a business claims it.");
    }
  }

  function handleBusinessCta() {
    setOpenModal(null);
    if (!live) {
      showToast("Verification flow would start here (Stripe Connect onboarding)");
      return;
    }
    if (!viewer) {
      router.push("/login?mode=signup");
      return;
    }
    if (!viewer.hasBusiness) {
      router.push("/onboard/business");
      return;
    }
    showToast("Your business is already set up.");
  }

  const claimFee = claimTarget
    ? Math.round(claimTarget.budget_cents * FEE_RATE)
    : 0;

  const topRated = useMemo(
    () =>
      leaderboard
        .filter((b) => b.review_count > 0 && b.avg_rating !== null)
        .sort(
          (a, b) =>
            (b.avg_rating ?? 0) - (a.avg_rating ?? 0) ||
            b.review_count - a.review_count,
        )
        .slice(0, 5),
    [leaderboard],
  );

  const mostActive = useMemo(
    () =>
      leaderboard
        .filter((b) => b.jobs_claimed > 0)
        .sort((a, b) => b.jobs_claimed - a.jobs_claimed)
        .slice(0, 5),
    [leaderboard],
  );

  return (
    <>
      <header className="gw-header">
        <Link className="gw-logo" href="/">
          <span className="gw-logo-seal">G</span>
          <h1>Guildwork</h1>
          <span className="tag">A quest board for local trades</span>
        </Link>
        <div className="gw-header-actions">
          {viewer ? (
            <>
              <span className="tag" style={{ alignSelf: "center" }}>
                {viewer.displayName}
                {viewer.role === "business" ? " · business" : ""}
              </span>
              {viewer.role === "business" && !viewer.hasBusiness && (
                <Link className="btn btn-ghost" href="/onboard/business">
                  Finish business setup
                </Link>
              )}
              <Link className="btn btn-ghost" href="/quests">
                My quests
              </Link>
              <button className="btn btn-ghost" onClick={handleSignOut}>
                Sign out
              </button>
            </>
          ) : (
            <>
              {live && (
                <Link className="btn btn-ghost" href="/login">
                  Sign in
                </Link>
              )}
              <button
                className="btn btn-ghost"
                onClick={() => setOpenModal("business")}
              >
                Join as a business
              </button>
            </>
          )}
          <button className="btn btn-wax" onClick={openPost}>
            Post a quest
          </button>
        </div>
      </header>

      <div className="gw-ribbon" role="list" aria-label="How it works">
        <span className="step" role="listitem"><em>1</em> Post your quest</span>
        <span className="arrow">→</span>
        <span className="step" role="listitem"><em>2</em> A verified business claims it</span>
        <span className="arrow">→</span>
        <span className="step" role="listitem"><em>3</em> Payment held in escrow</span>
        <span className="arrow">→</span>
        <span className="step" role="listitem"><em>4</em> Both sides approve</span>
        <span className="arrow">→</span>
        <span className="step" role="listitem"><em>5</em> Bounty released</span>
      </div>

      <main className="board-wrap">
        <div className="board">
          <div className="board-title">
            <h2>The Quest Board</h2>
            <p>Open bounties · Tucson, AZ</p>
          </div>

          <div className="filters" role="tablist" aria-label="Filter by category">
            <button
              role="tab"
              aria-selected={activeCat === "all"}
              className={`tag-chip${activeCat === "all" ? " active" : ""}`}
              onClick={() => setActiveCat("all")}
            >
              All
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c}
                role="tab"
                aria-selected={activeCat === c}
                className={`tag-chip${activeCat === c ? " active" : ""}`}
                onClick={() => setActiveCat(c)}
              >
                {CATEGORY_LABELS[c]}
              </button>
            ))}
          </div>

          <div className="filter-row2">
            <input
              type="search"
              placeholder="Search quests…"
              aria-label="Search quests"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              aria-label="Filter by bounty size"
              value={budget}
              onChange={(e) => setBudget(e.target.value as BudgetFilter)}
            >
              <option value="all">Any bounty</option>
              <option value="0-10000">Under $100</option>
              <option value="10000-30000">$100 – $300</option>
              <option value="30000-999999">$300+</option>
            </select>
            <select
              aria-label="Sort quests"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortBy)}
            >
              <option value="new">Newest first</option>
              <option value="high">Highest bounty</option>
              <option value="low">Lowest bounty</option>
            </select>
          </div>

          <div className="quest-grid">
            {loadError && (
              <div className="board-empty">
                The board couldn&apos;t be reached — refresh in a moment. If it
                keeps happening, the guild&apos;s scribes are on it.
              </div>
            )}
            {!loadError && visible.length === 0 && (
              <div className="board-empty">
                {quests.length === 0
                  ? "The board is wide open — be the first to post a quest."
                  : "No quests match these filters. Broaden your search or post a new quest."}
              </div>
            )}
            {visible.map((x) => (
              <article className="quest" key={x.id}>
                <span className="quest-cat">{CATEGORY_LABELS[x.category]}</span>
                <h3>{x.title}</h3>
                <p className="desc">{x.description}</p>
                <div className="meta">
                  <span>📍 {x.loc}</span>
                  <span>Posted {ago(x.postedHoursAgo)}</span>
                </div>
                <div className="bottom">
                  <div className="bounty">
                    <span className="seal">{formatUsd(x.budget_cents)}</span>
                    <span className="label">
                      Bounty
                      <br />
                      in escrow
                    </span>
                  </div>
                  <button className="btn btn-claim" onClick={() => openClaim(x)}>
                    Claim quest
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>

        <section className="standings" aria-label="Guild standings">
          <div className="standings-head">
            <h2>Guild Standings</h2>
            <p>The businesses making a name for themselves</p>
          </div>
          <div className="standings-grid">
            <div className="standings-card">
              <h3>⭐ Highest rated</h3>
              {topRated.length === 0 ? (
                <p className="standings-empty">
                  No reviews yet — complete a quest to enter the standings.
                </p>
              ) : (
                <ol>
                  {topRated.map((b, i) => (
                    <li key={b.id}>
                      <span className="medal" aria-hidden="true">
                        {medal(i)}
                      </span>
                      <span className="who">{b.business_name}</span>
                      <span className="stat">
                        <strong>{b.avg_rating?.toFixed(1)} ★</strong> ·{" "}
                        {b.review_count}{" "}
                        {b.review_count === 1 ? "review" : "reviews"}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
            <div className="standings-card">
              <h3>🛠️ Most quests taken</h3>
              {mostActive.length === 0 ? (
                <p className="standings-empty">
                  No quests claimed yet — the board is wide open.
                </p>
              ) : (
                <ol>
                  {mostActive.map((b, i) => (
                    <li key={b.id}>
                      <span className="medal" aria-hidden="true">
                        {medal(i)}
                      </span>
                      <span className="who">{b.business_name}</span>
                      <span className="stat">
                        <strong>{b.jobs_claimed}</strong> taken ·{" "}
                        {b.jobs_completed} done
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="gw-footer">
        Payments held safely in escrow via Stripe · Every business identity-verified before payout
        <br />
        Guild fee: 10% of the bounty, only when the quest is completed
        <br />
        <Link href="/blog">Guild Notes — local guides for Tucson services</Link>
        {" · "}
        <Link href="/terms">Terms</Link>
        {" · "}
        <Link href="/privacy">Privacy</Link>
      </footer>

      {openModal === "claim" && claimTarget && (
        <div
          className="overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="claimTitle"
          onClick={(e) => e.target === e.currentTarget && setOpenModal(null)}
        >
          <div className="scroll">
            <button className="close-x" onClick={() => setOpenModal(null)} aria-label="Close">
              ✕
            </button>
            <h3 id="claimTitle">Claim this quest</h3>
            <p className="sub">{claimTarget.title}</p>
            <div className="ledger">
              <div className="row">
                <span>Bounty (client pays into escrow)</span>
                <span>{formatUsd(claimTarget.budget_cents)}</span>
              </div>
              <div className="row">
                <span>Guild fee (10%)</span>
                <span className="fee">−{formatUsd(claimFee)}</span>
              </div>
              <div className="row total">
                <span>You receive on completion</span>
                <span>{formatUsd(claimTarget.budget_cents - claimFee)}</span>
              </div>
            </div>
            <p className="escrow-note">
              {live
                ? "Payments aren't wired up yet — claiming takes the quest off the board and assigns it to your business. Escrow, refunds, and payouts arrive with Stripe integration."
                : "The client's payment is captured into escrow when you claim. Funds are released to your account once both of you mark the quest complete. The client can cancel for a full refund at any time before you start work. Contact details stay masked until the quest is claimed and payment is secured — until then, chat happens here."}
            </p>
            <div className="actions">
              <button
                className="btn btn-ghost"
                style={{ color: "var(--ink)", borderColor: "var(--parchment-edge)" }}
                onClick={() => setOpenModal(null)}
              >
                Not yet
              </button>
              <button className="btn btn-claim" onClick={confirmClaim} disabled={pending}>
                {pending ? "Claiming…" : "Claim quest"}
              </button>
            </div>
          </div>
        </div>
      )}

      {openModal === "post" && (
        <div
          className="overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="postTitle"
          onClick={(e) => e.target === e.currentTarget && setOpenModal(null)}
        >
          <div className="scroll">
            <button className="close-x" onClick={() => setOpenModal(null)} aria-label="Close">
              ✕
            </button>
            <h3 id="postTitle">Post a quest</h3>
            <p className="sub">Tell the guild what you need done</p>
            <label htmlFor="pTitle">Quest title</label>
            <input
              id="pTitle"
              placeholder="e.g. Full interior detail for my SUV"
              value={pTitle}
              onChange={(e) => setPTitle(e.target.value)}
            />
            <label htmlFor="pCat">Category</label>
            <select
              id="pCat"
              value={pCat}
              onChange={(e) => setPCat(e.target.value as QuestCategory)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </option>
              ))}
            </select>
            <label htmlFor="pBudget">Bounty (your budget, USD)</label>
            <input
              id="pBudget"
              type="number"
              min={20}
              placeholder="150"
              value={pBudget}
              onChange={(e) => setPBudget(e.target.value)}
            />
            <label htmlFor="pDesc">Details</label>
            <textarea
              id="pDesc"
              placeholder="What needs doing, when, and anything a business should know."
              value={pDesc}
              onChange={(e) => setPDesc(e.target.value)}
            />
            <label htmlFor="pZip">ZIP code</label>
            <input
              id="pZip"
              placeholder="85719"
              maxLength={5}
              value={pZip}
              onChange={(e) => setPZip(e.target.value)}
            />
            <div className="actions">
              <button
                className="btn btn-ghost"
                style={{ color: "var(--ink)", borderColor: "var(--parchment-edge)" }}
                onClick={() => setOpenModal(null)}
              >
                Cancel
              </button>
              <button className="btn btn-wax" onClick={submitPost} disabled={pending}>
                {pending ? "Pinning…" : "Pin it to the board"}
              </button>
            </div>
          </div>
        </div>
      )}

      {openModal === "business" && (
        <div
          className="overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bizTitle"
          onClick={(e) => e.target === e.currentTarget && setOpenModal(null)}
        >
          <div className="scroll">
            <button className="close-x" onClick={() => setOpenModal(null)} aria-label="Close">
              ✕
            </button>
            <h3 id="bizTitle">Join as a business</h3>
            <p className="sub">Verification required</p>
            <p style={{ fontSize: "15.5px", lineHeight: 1.55, marginBottom: 12 }}>
              To claim quests and receive payouts, your business completes identity
              verification through our payments partner, Stripe. You&apos;ll provide your
              legal business name, tax ID, and a bank account. Verification is required
              before you can claim your first quest.
            </p>
            <div className="ledger">
              <div className="row"><span>Sign up</span><span>Free</span></div>
              <div className="row"><span>Claiming a quest</span><span>Free</span></div>
              <div className="row">
                <span>Guild fee on completed quests</span>
                <span className="fee">10%</span>
              </div>
            </div>
            <div className="actions">
              <button className="btn btn-claim" onClick={handleBusinessCta}>
                Begin verification
              </button>
            </div>
          </div>
        </div>
      )}

      <div className={`toast${toast ? " show" : ""}`} aria-live="polite">
        {toast}
      </div>
    </>
  );
}
