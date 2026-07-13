"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { QuestCategory } from "@/lib/database.types";
import { CATEGORIES } from "@/lib/categories";

export interface ActionResult {
  ok: boolean;
  message: string;
}

export interface PostQuestInput {
  title: string;
  category: QuestCategory;
  description: string;
  budgetCents: number;
  zip: string;
}

// Insert goes through the session-scoped client, so RLS enforces
// client_id = auth.uid() and a clean 'open' quest.
export async function postQuest(input: PostQuestInput): Promise<ActionResult> {
  const title = input.title.trim();
  if (title.length < 4 || title.length > 120) {
    return { ok: false, message: "Title must be 4–120 characters." };
  }
  if (!CATEGORIES.includes(input.category)) {
    return { ok: false, message: "Pick a valid category." };
  }
  if (!Number.isInteger(input.budgetCents) || input.budgetCents < 2000) {
    return { ok: false, message: "The bounty must be at least $20." };
  }
  if (!/^[0-9]{5}$/.test(input.zip)) {
    return { ok: false, message: "Enter a 5-digit ZIP code." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "Sign in to post a quest." };

  const { error } = await supabase.from("quests").insert({
    client_id: user.id,
    title,
    category: input.category,
    description: input.description.trim(),
    budget_cents: input.budgetCents,
    zip: input.zip,
  });
  if (error) {
    return { ok: false, message: `Could not post the quest: ${error.message}` };
  }

  revalidatePath("/");
  return {
    ok: true,
    message: "Quest posted. Payment is only collected once a business claims it.",
  };
}

// Claim is a status transition, so it runs with the service_role key
// (RLS has no client-side path to change status — by design). No
// payment yet: this will later pair with PaymentIntent creation, which
// is why the conditional update pattern matters (see schema notes).
export async function claimQuest(questId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "Sign in to claim a quest." };

  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("profile_id", user.id)
    .maybeSingle();
  if (!business) {
    return {
      ok: false,
      message: "You need a business account to claim quests.",
    };
  }

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return { ok: false, message: "The server is not configured for claims yet." };
  }
  const admin = createAdminClient();

  const { data: quest } = await admin
    .from("quests")
    .select("client_id, status")
    .eq("id", questId)
    .maybeSingle();
  if (!quest) return { ok: false, message: "That quest no longer exists." };
  if (quest.client_id === user.id) {
    return { ok: false, message: "You can't claim your own quest." };
  }

  // Single conditional update prevents double-claims: if another
  // business got here first, zero rows come back.
  const { data: updated, error } = await admin
    .from("quests")
    .update({
      status: "claimed",
      business_id: business.id,
      claimed_at: new Date().toISOString(),
    })
    .eq("id", questId)
    .eq("status", "open")
    .select("id");
  if (error) {
    return { ok: false, message: `Could not claim the quest: ${error.message}` };
  }
  if (!updated || updated.length === 0) {
    return {
      ok: false,
      message: "Another business claimed this quest first.",
    };
  }

  revalidatePath("/");
  return {
    ok: true,
    message: "Quest claimed! It's off the board — coordinate with the client in chat.",
  };
}
