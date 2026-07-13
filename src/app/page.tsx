import QuestBoardPage from "@/components/QuestBoardPage";
import { SEED_QUESTS, type BoardQuest } from "@/lib/seed-quests";

// Server component: reads open quests from Supabase when configured,
// otherwise falls back to seed data so the board renders on a fresh clone.
async function loadOpenQuests(): Promise<BoardQuest[]> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return SEED_QUESTS;
  }

  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("quests")
    .select("id, title, category, description, budget_cents, zip, created_at")
    .eq("status", "open")
    .order("created_at", { ascending: false });

  if (error || !data) return SEED_QUESTS;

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

export default async function Home() {
  const quests = await loadOpenQuests();
  return <QuestBoardPage initialQuests={quests} />;
}
