import QuestBoardPage, { type Viewer } from "@/components/QuestBoardPage";
import { SEED_QUESTS, type BoardQuest } from "@/lib/seed-quests";
import { SEED_LEADERBOARD } from "@/lib/seed-leaderboard";
import type { LeaderboardEntry } from "@/lib/database.types";

const hasSupabaseEnv = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

// Server component: reads open quests + the signed-in viewer from
// Supabase when configured, otherwise falls back to seed data so the
// board renders on a fresh clone.
async function loadOpenQuests(): Promise<BoardQuest[]> {
  if (!hasSupabaseEnv) return SEED_QUESTS;

  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("quests")
    .select("id, title, category, description, budget_cents, zip, created_at")
    .eq("status", "open")
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  return data.map((q) => ({
    id: q.id,
    title: q.title,
    category: q.category,
    description: q.description,
    budget_cents: q.budget_cents,
    loc: `ZIP ${q.zip}`,
    postedHoursAgo: Math.max(
      0,
      Math.floor((Date.now() - new Date(q.created_at).getTime()) / 3_600_000),
    ),
  }));
}

async function loadViewer(): Promise<Viewer | null> {
  if (!hasSupabaseEnv) return null;

  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: profile }, { data: business }] = await Promise.all([
    supabase
      .from("profiles")
      .select("role, display_name")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("businesses")
      .select("id")
      .eq("profile_id", user.id)
      .maybeSingle(),
  ]);

  return {
    id: user.id,
    displayName: profile?.display_name ?? "Member",
    role: profile?.role ?? "client",
    hasBusiness: Boolean(business),
  };
}

async function loadLeaderboard(): Promise<LeaderboardEntry[]> {
  if (!hasSupabaseEnv) return SEED_LEADERBOARD;

  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("business_leaderboard")
    .select("*");

  if (error || !data) return [];
  return data;
}

export default async function Home() {
  const [quests, viewer, leaderboard] = await Promise.all([
    loadOpenQuests(),
    loadViewer(),
    loadLeaderboard(),
  ]);
  return (
    <QuestBoardPage
      initialQuests={quests}
      viewer={viewer}
      leaderboard={leaderboard}
      live={hasSupabaseEnv}
    />
  );
}
