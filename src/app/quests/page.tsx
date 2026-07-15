import Link from "next/link";
import { redirect } from "next/navigation";
import type { Quest, QuestStatus } from "@/lib/database.types";
import { CATEGORY_LABELS } from "@/lib/categories";
import { formatUsd } from "@/lib/money";

export const metadata = { title: "My quests" };

const STATUS_LABELS: Record<QuestStatus, string> = {
  open: "Open",
  claimed: "Claimed",
  in_progress: "In progress",
  pending_approval: "Awaiting approval",
  completed: "Completed",
  cancelled: "Cancelled",
};

function QuestRow({ quest }: { quest: Quest }) {
  return (
    <li>
      <div className="quest-row-main">
        <span className={`status-chip status-${quest.status}`}>
          {STATUS_LABELS[quest.status]}
        </span>
        <span className="who">{quest.title}</span>
      </div>
      <span className="stat">
        {CATEGORY_LABELS[quest.category]} · ZIP {quest.zip} ·{" "}
        <strong>{formatUsd(quest.budget_cents)}</strong>
      </span>
    </li>
  );
}

export default async function MyQuestsPage() {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    redirect("/");
  }

  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: posted }, { data: business }] = await Promise.all([
    supabase
      .from("quests")
      .select("*")
      .eq("client_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("businesses")
      .select("id, business_name")
      .eq("profile_id", user.id)
      .maybeSingle(),
  ]);

  let claimed: Quest[] = [];
  if (business) {
    const { data } = await supabase
      .from("quests")
      .select("*")
      .eq("business_id", business.id)
      .order("claimed_at", { ascending: false });
    claimed = data ?? [];
  }

  return (
    <>
      <header className="gw-header">
        <Link className="gw-logo" href="/">
          <span className="gw-logo-seal">G</span>
          <h1>Guildwork</h1>
          <span className="tag">A quest board for local trades</span>
        </Link>
        <div className="gw-header-actions">
          <Link className="btn btn-ghost" href="/">
            Back to the board
          </Link>
        </div>
      </header>

      <main className="board-wrap">
        <div className="standings-head">
          <h2>My Quests</h2>
          <p>Everything you&apos;ve posted or taken on</p>
        </div>

        <div className="standings-grid">
          <div className="standings-card">
            <h3>📜 Quests I posted</h3>
            {!posted || posted.length === 0 ? (
              <p className="standings-empty">
                Nothing yet — <Link href="/">post your first quest</Link> and
                the guild will take it from there.
              </p>
            ) : (
              <ol>
                {posted.map((q) => (
                  <QuestRow key={q.id} quest={q} />
                ))}
              </ol>
            )}
          </div>

          <div className="standings-card">
            <h3>🛠️ Quests my business claimed</h3>
            {!business ? (
              <p className="standings-empty">
                You don&apos;t have a business account. Claimed quests show up
                here once you do.
              </p>
            ) : claimed.length === 0 ? (
              <p className="standings-empty">
                {business.business_name} hasn&apos;t claimed a quest yet —{" "}
                <Link href="/">browse the open board</Link>.
              </p>
            ) : (
              <ol>
                {claimed.map((q) => (
                  <QuestRow key={q.id} quest={q} />
                ))}
              </ol>
            )}
          </div>
        </div>
      </main>

      <footer className="gw-footer">
        Payments held safely in escrow via Stripe · Every business
        identity-verified before payout
      </footer>
    </>
  );
}
