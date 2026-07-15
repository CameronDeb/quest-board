import Link from "next/link";
import type { Metadata } from "next";
import { BLOG_POSTS } from "@/lib/blog-posts";

export const metadata: Metadata = {
  title: "Guild Notes — local guides for Tucson services",
  description:
    "Practical guides from the Guildwork board: what detailing, landscaping, cleaning, and photography cost in Tucson, AZ, and how to hire well.",
  alternates: { canonical: "/blog" },
};

export default function BlogIndexPage() {
  const posts = [...BLOG_POSTS].sort((a, b) => b.date.localeCompare(a.date));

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
          <h2>Guild Notes</h2>
          <p>Local guides for hiring well in Tucson, AZ</p>
        </div>

        <div className="notes-list">
          {posts.map((post) => (
            <Link className="note-card" href={`/blog/${post.slug}`} key={post.slug}>
              <p className="note-meta">
                {post.category} ·{" "}
                {new Date(post.date + "T12:00:00Z").toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
              <h3>{post.title}</h3>
              <p>{post.description}</p>
            </Link>
          ))}
        </div>
      </main>

      <footer className="gw-footer">
        Need something done instead of read?{" "}
        <Link href="/">Post a quest on the board</Link>
      </footer>
    </>
  );
}
