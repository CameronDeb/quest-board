// Canonical site URL for metadata, sitemap, and structured data.
// Set NEXT_PUBLIC_SITE_URL in production (e.g. https://guildwork.vercel.app
// or the custom domain); localhost keeps dev links working.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const SITE_NAME = "Guildwork";

// TODO: replace with your registered legal entity (e.g. "Guildwork LLC")
// and a real support inbox before launch.
export const LEGAL_ENTITY = "Guildwork";
export const SUPPORT_EMAIL = "support@example.com";
export const SITE_TAGLINE = "A quest board for local trades in Tucson, AZ";
export const SITE_DESCRIPTION =
  "Post a quest for detailing, photography, landscaping, cleaning, handyman work, or pet care in Tucson. A verified local business claims it, payment is held in escrow, and the bounty is released when you're both happy.";
