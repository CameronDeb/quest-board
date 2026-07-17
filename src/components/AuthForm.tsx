"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { UserRole } from "@/lib/database.types";

type Mode = "signin" | "signup" | "reset";

// Auth is an onboarding surface: clean and neutral, no parchment theming.
export default function AuthForm({ initialMode }: { initialMode: Mode }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [role, setRole] = useState<UserRole>("client");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
      setError("Supabase isn't configured yet — copy .env.example to .env.local first.");
      return;
    }
    setPending(true);
    const supabase = createClient();

    try {
      if (mode === "reset") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) {
          setError(error.message);
          return;
        }
        setNotice(
          "If an account exists for that email, a reset link is on its way. Open it in this same browser.",
        );
        return;
      }
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) {
          setError(error.message);
          return;
        }
        router.push("/");
        router.refresh();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: displayName.trim() || "New member", role },
          },
        });
        if (error) {
          setError(error.message);
          return;
        }
        if (!data.session) {
          setNotice(
            "Check your email to confirm your account, then sign in here.",
          );
          setMode("signin");
          return;
        }
        router.push(role === "business" ? "/onboard/business" : "/");
        router.refresh();
      }
    } finally {
      setPending(false);
    }
  }

  const inputClass =
    "w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-neutral-500 focus:ring-2 focus:ring-neutral-300";
  const labelClass = "mb-1 mt-4 block text-sm font-medium text-neutral-700";

  return (
    <div className="w-full max-w-sm rounded-xl border border-neutral-200 bg-white p-8 shadow-sm">
      <h1 className="text-xl font-semibold text-neutral-900">
        {mode === "signin"
          ? "Sign in to Guildwork"
          : mode === "signup"
            ? "Create your account"
            : "Reset your password"}
      </h1>
      <p className="mt-1 text-sm text-neutral-500">
        {mode === "signin"
          ? "Welcome back to the quest board."
          : mode === "signup"
            ? "Post quests as a client, or claim them as a business."
            : "Enter your email and we'll send you a reset link."}
      </p>

      <form onSubmit={handleSubmit}>
        {mode === "signup" && (
          <>
            <label className={labelClass} htmlFor="displayName">
              Display name
            </label>
            <input
              id="displayName"
              className={inputClass}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Sam from Midtown"
              required
            />

            <span className={labelClass}>I&apos;m joining as</span>
            <div className="grid grid-cols-2 gap-2">
              {(["client", "business"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`rounded-md border px-3 py-2 text-sm font-medium transition ${
                    role === r
                      ? "border-neutral-900 bg-neutral-900 text-white"
                      : "border-neutral-300 bg-white text-neutral-700 hover:border-neutral-400"
                  }`}
                >
                  {r === "client" ? "Client" : "Business"}
                </button>
              ))}
            </div>
          </>
        )}

        <label className={labelClass} htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          className={inputClass}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />

        {mode !== "reset" && (
          <>
            <label className={labelClass} htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              className={inputClass}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={
                mode === "signin" ? "current-password" : "new-password"
              }
              minLength={8}
              required
            />
          </>
        )}

        {mode === "signin" && (
          <p className="mt-2 text-right text-xs">
            <button
              type="button"
              className="text-neutral-500 underline hover:text-neutral-900"
              onClick={() => {
                setError("");
                setNotice("");
                setMode("reset");
              }}
            >
              Forgot password?
            </button>
          </p>
        )}

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        {notice && <p className="mt-3 text-sm text-green-700">{notice}</p>}

        <button
          type="submit"
          disabled={pending}
          className="mt-6 w-full rounded-md bg-neutral-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-neutral-700 disabled:opacity-50"
        >
          {pending
            ? "One moment…"
            : mode === "signin"
              ? "Sign in"
              : mode === "signup"
                ? "Create account"
                : "Send reset link"}
        </button>

        {mode === "signup" && (
          <p className="mt-3 text-center text-xs text-neutral-500">
            By creating an account you agree to our{" "}
            <a href="/terms" className="underline">
              Terms of Service
            </a>{" "}
            and{" "}
            <a href="/privacy" className="underline">
              Privacy Policy
            </a>
            .
          </p>
        )}
      </form>

      <p className="mt-4 text-center text-sm text-neutral-500">
        {mode === "signin" ? (
          <>
            New here?{" "}
            <button
              className="font-medium text-neutral-900 underline"
              onClick={() => setMode("signup")}
            >
              Create an account
            </button>
          </>
        ) : (
          <>
            {mode === "reset" ? "Remembered it?" : "Already a member?"}{" "}
            <button
              className="font-medium text-neutral-900 underline"
              onClick={() => {
                setError("");
                setNotice("");
                setMode("signin");
              }}
            >
              Sign in
            </button>
          </>
        )}
      </p>
    </div>
  );
}
