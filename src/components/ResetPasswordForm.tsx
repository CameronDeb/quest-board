"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Stage = "verifying" | "ready" | "invalid";

// Landing page for the recovery link. The Supabase browser client
// exchanges the ?code= from the email for a session (PKCE — the link
// must be opened in the browser that requested it), after which the
// user may set a new password.
export default function ResetPasswordForm() {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>("verifying");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) setStage("ready");
    });

    (async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        setStage("ready");
        return;
      }
      const code = new URLSearchParams(window.location.search).get("code");
      if (!code) {
        setStage("invalid");
        return;
      }
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) {
        // The auto-detection may have consumed the code already —
        // re-check before declaring the link dead.
        const { data: retry } = await supabase.auth.getSession();
        setStage(retry.session ? "ready" : "invalid");
        return;
      }
      setStage("ready");
    })();

    return () => sub.subscription.unsubscribe();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }
    setPending(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    setPending(false);
    if (error) {
      setError(error.message);
      return;
    }
    router.push("/");
    router.refresh();
  }

  const inputClass =
    "w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-neutral-500 focus:ring-2 focus:ring-neutral-300";
  const labelClass = "mb-1 mt-4 block text-sm font-medium text-neutral-700";

  return (
    <div className="w-full max-w-sm rounded-xl border border-neutral-200 bg-white p-8 shadow-sm">
      <h1 className="text-xl font-semibold text-neutral-900">
        Choose a new password
      </h1>

      {stage === "verifying" && (
        <p className="mt-3 text-sm text-neutral-500">Checking your link…</p>
      )}

      {stage === "invalid" && (
        <>
          <p className="mt-3 text-sm text-red-600">
            This reset link is invalid or has expired. Links only work in the
            same browser you requested them from.
          </p>
          <a
            href="/login"
            className="mt-4 inline-block text-sm font-medium text-neutral-900 underline"
          >
            Request a new link
          </a>
        </>
      )}

      {stage === "ready" && (
        <form onSubmit={handleSubmit}>
          <label className={labelClass} htmlFor="newPassword">
            New password
          </label>
          <input
            id="newPassword"
            type="password"
            className={inputClass}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            minLength={8}
            required
          />

          <label className={labelClass} htmlFor="confirmPassword">
            Confirm new password
          </label>
          <input
            id="confirmPassword"
            type="password"
            className={inputClass}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
            minLength={8}
            required
          />

          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={pending}
            className="mt-6 w-full rounded-md bg-neutral-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-neutral-700 disabled:opacity-50"
          >
            {pending ? "One moment…" : "Set new password"}
          </button>
        </form>
      )}
    </div>
  );
}
