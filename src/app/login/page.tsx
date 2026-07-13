import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Sign in — Guildwork" };

export default async function LoginPage(props: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const search = await props.searchParams;

  // Already signed in? Straight back to the board.
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) redirect("/");
  }

  const initialMode = search.mode === "signup" ? "signup" : "signin";

  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-100 p-6 font-sans">
      <AuthForm initialMode={initialMode} />
    </main>
  );
}
