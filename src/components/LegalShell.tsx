import Link from "next/link";

// Legal pages use the clean/neutral register — trust over flavor.
export default function LegalShell({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-neutral-100 font-sans text-neutral-900">
      <div className="mx-auto max-w-3xl px-6 py-12">
        <Link
          href="/"
          className="text-sm font-medium text-neutral-500 hover:text-neutral-900"
        >
          ← Back to Guildwork
        </Link>
        <h1 className="mt-4 text-3xl font-semibold">{title}</h1>
        <p className="mt-1 text-sm text-neutral-500">Last updated: {updated}</p>
        <div className="legal-prose mt-8">{children}</div>
      </div>
    </main>
  );
}
