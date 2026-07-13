import { redirect } from "next/navigation";
import BusinessOnboardForm from "@/components/BusinessOnboardForm";

export const metadata = { title: "Business setup — Guildwork" };

export default async function BusinessOnboardPage() {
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

  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("profile_id", user.id)
    .maybeSingle();
  if (business) redirect("/");

  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-100 p-6 font-sans">
      <BusinessOnboardForm userId={user.id} />
    </main>
  );
}
