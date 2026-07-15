import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BLOG_POSTS, getPost } from "@/lib/blog-posts";
import { SITE_NAME, SITE_URL } from "@/lib/site";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug } = await props.params;
  const post = getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      publishedTime: post.date,
    },
  };
}

export default async function BlogPostPage(props: Props) {
  const { slug } = await props.params;
  const post = getPost(slug);
  if (!post) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    author: { "@type": "Organization", name: SITE_NAME },
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
  };

  return (
    <>
      <header className="gw-header">
        <Link className="gw-logo" href="/">
          <span className="gw-logo-seal">G</span>
          <h1>Guildwork</h1>
          <span className="tag">A quest board for local trades</span>
        </Link>
        <div className="gw-header-actions">
          <Link className="btn btn-ghost" href="/blog">
            All Guild Notes
          </Link>
          <Link className="btn btn-wax" href="/">
            Post a quest
          </Link>
        </div>
      </header>

      <main className="board-wrap">
        <article className="article">
          <p className="note-meta">
            {post.category} ·{" "}
            {new Date(post.date + "T12:00:00Z").toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
          <h1>{post.title}</h1>
          {post.blocks.map((block, i) =>
            block.type === "h2" ? (
              <h2 key={i}>{block.text}</h2>
            ) : (
              <p key={i}>{block.text}</p>
            ),
          )}
          <p className="article-cta">
            Ready to get it done? <Link href="/">Post it as a quest</Link> — a
            verified Tucson business claims it, your payment sits safely in
            escrow, and the bounty is only released when you&apos;re happy.
          </p>
        </article>
      </main>

      <footer className="gw-footer">
        Guildwork · Tucson, AZ — quests, bounties, and businesses you can trust
      </footer>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
