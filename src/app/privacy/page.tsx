import type { Metadata } from "next";
import Link from "next/link";
import LegalShell from "@/components/LegalShell";
import { LEGAL_ENTITY, SITE_NAME, SUPPORT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${SITE_NAME} collects, uses, and protects your information.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalShell title="Privacy Policy" updated="July 14, 2026">
      <p>
        This policy explains what information {LEGAL_ENTITY} (&quot;
        {SITE_NAME},&quot; &quot;we&quot;) collects when you use the Platform,
        how we use it, and the choices you have.
      </p>

      <h2>1. Information we collect</h2>
      <ul>
        <li>
          <strong>Account information</strong> — your email address, password
          (stored as a hash by our authentication provider), display name, and
          role (client or business). Business accounts also include a business
          name, service categories, and service ZIP codes.
        </li>
        <li>
          <strong>Quest content</strong> — titles, descriptions, budgets, and
          ZIP codes you post. Open quests are publicly visible; they should
          never contain personal contact information.
        </li>
        <li>
          <strong>Messages</strong> — in-app chat between quest participants.
          Messages are automatically screened for contact information (phone
          numbers, emails) to protect our contact-masking system, and flagged
          messages may be reviewed.
        </li>
        <li>
          <strong>Payment information</strong> — handled entirely by Stripe. We
          never receive or store card numbers or bank details; we store only
          references (such as payment status identifiers) needed to operate
          escrow.
        </li>
        <li>
          <strong>Technical data</strong> — authentication cookies needed to
          keep you signed in, and standard server logs from our hosting
          providers.
        </li>
      </ul>

      <h2>2. How we use information</h2>
      <p>
        To operate the marketplace: displaying quests, matching businesses,
        processing escrow payments, revealing contact details to both parties
        once a quest is claimed and paid, computing leaderboards from reviews,
        preventing fraud and platform circumvention, and providing support. We
        do not sell your personal information.
      </p>

      <h2>3. Who we share it with</h2>
      <ul>
        <li>
          <strong>Service providers</strong> — Supabase (authentication,
          database, realtime chat), Stripe (payments and identity verification
          for businesses), and Vercel (hosting). Each processes data under its
          own terms and safeguards.
        </li>
        <li>
          <strong>Other users</strong> — your display name appears with your
          quests, messages, and reviews. Contact details held by our
          authentication provider are revealed only to the other party of a
          claimed, paid quest at the &quot;start work&quot; stage.
        </li>
        <li>
          <strong>Legal</strong> — we may disclose information if required by
          law or to protect the rights and safety of users or the Platform.
        </li>
      </ul>

      <h2>4. Retention</h2>
      <p>
        We keep account data while your account is active. Quest, message, and
        review records are retained as part of transaction history (including
        for dispute resolution and legal compliance) and may persist after
        account closure in de-identified or archival form.
      </p>

      <h2>5. Your choices and rights</h2>
      <p>
        You can update your display name in the app and request account
        deletion or a copy of your data by emailing{" "}
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. Depending on
        where you live, you may have additional rights (such as access,
        correction, and deletion) under laws like the California Consumer
        Privacy Act; we honor verified requests to the extent required.
      </p>

      <h2>6. Security</h2>
      <p>
        Access to data is controlled with row-level security in our database,
        authentication is handled by Supabase, and payment data never touches
        our servers. No system is perfectly secure; use a strong, unique
        password.
      </p>

      <h2>7. Children</h2>
      <p>
        The Platform is not directed to children under 18, and we do not
        knowingly collect their information.
      </p>

      <h2>8. Changes and contact</h2>
      <p>
        We will post any changes to this policy here and update the date above.
        Questions: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. See
        also our <Link href="/terms">Terms of Service</Link>.
      </p>
    </LegalShell>
  );
}
