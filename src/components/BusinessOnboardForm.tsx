"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

// Onboarding surface: clean and neutral, no parchment theming.
export default function BusinessOnboardForm({ userId }: { userId: string }) {
  const router = useRouter();
  const [businessName, setBusinessName] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setPending(true);
    const supabase = createClient();

    // RLS: users may insert their own business row, pending only.
    const { error } = await supabase.from("businesses").insert({
      profile_id: userId,
      business_name: businessName.trim(),
    });
    setPending(false);

    if (error) {
      setError(error.message);
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <div className="w-full max-w-sm rounded-xl border border-neutral-200 bg-white p-8 shadow-sm">
      <h1 className="text-xl font-semibold text-neutral-900">
        Set up your business
      </h1>
      <p className="mt-1 text-sm text-neutral-500">
        This lets you claim quests from the board. Identity verification and
        payouts (via Stripe) come later — for now we just need a name.
      </p>

      <form onSubmit={handleSubmit}>
        <label
          className="mb-1 mt-4 block text-sm font-medium text-neutral-700"
          htmlFor="businessName"
        >
          Business name
        </label>
        <input
          id="businessName"
          className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-neutral-500 focus:ring-2 focus:ring-neutral-300"
          value={businessName}
          onChange={(e) => setBusinessName(e.target.value)}
          placeholder="Desert Shine Detailing LLC"
          minLength={2}
          required
        />

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={pending}
          className="mt-6 w-full rounded-md bg-neutral-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-neutral-700 disabled:opacity-50"
        >
          {pending ? "One moment…" : "Create business"}
        </button>
      </form>
    </div>
  );
}
