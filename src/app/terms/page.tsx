import type { Metadata } from "next";
import Link from "next/link";
import LegalShell from "@/components/LegalShell";
import { LEGAL_ENTITY, SITE_NAME, SUPPORT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `The terms that govern your use of ${SITE_NAME}, the quest board for local services in Tucson, AZ.`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalShell title="Terms of Service" updated="July 14, 2026">
      <p>
        Welcome to {SITE_NAME}. These Terms of Service (&quot;Terms&quot;) are a
        binding agreement between you and {LEGAL_ENTITY} (&quot;{SITE_NAME},&quot;
        &quot;we,&quot; &quot;us&quot;) governing your use of our website and
        services (the &quot;Platform&quot;). By creating an account or using the
        Platform, you agree to these Terms. If you do not agree, do not use the
        Platform.
      </p>

      <h2>1. What {SITE_NAME} is — and is not</h2>
      <p>
        {SITE_NAME} is a neutral venue: an online marketplace where people
        (&quot;Clients&quot;) post requests for local services
        (&quot;Quests&quot;) and independent service providers
        (&quot;Businesses&quot;) offer to perform them. {SITE_NAME} does not
        perform services, does not employ Businesses, and is not a party to any
        agreement between a Client and a Business. When a Business claims a
        Quest, the resulting contract for services is solely between the Client
        and the Business.
      </p>
      <p>
        We do not supervise, direct, or control a Business&apos;s work, and we
        do not guarantee its quality, safety, legality, or fitness for any
        purpose. Identity or account verification, where offered, is limited in
        scope and is not an endorsement or guarantee of any user.
      </p>

      <h2>2. Eligibility and accounts</h2>
      <p>
        You must be at least 18 years old and able to form a binding contract
        to use the Platform. You agree to provide accurate information, keep
        your credentials secure, and accept responsibility for all activity
        under your account. Businesses represent that they hold any licenses,
        registrations, and insurance required to perform the services they
        offer.
      </p>

      <h2>3. Quests, payments, and fees</h2>
      <p>
        Payments are processed by Stripe. When a Business claims a Quest, the
        Client&apos;s payment for the posted bounty is collected and held
        pending completion (&quot;escrow&quot;). When both the Client and the
        Business confirm completion, the bounty is released to the Business,
        minus a platform fee of 10% of the bounty. We never store card details;
        payment information is handled by Stripe under its own terms.
        Businesses receiving payouts must also agree to the{" "}
        <a
          href="https://stripe.com/connect-account/legal"
          rel="noopener noreferrer"
          target="_blank"
        >
          Stripe Connected Account Agreement
        </a>
        .
      </p>
      <p>
        Circumventing the Platform — soliciting or accepting payment outside it
        for a Quest arranged through it — is a violation of these Terms and may
        result in account termination.
      </p>

      <h2>4. Cancellations and refunds</h2>
      <p>
        A Client may cancel a Quest for a full refund at any time before the
        Business begins work. Once work has started, cancellations and refund
        requests are handled through our support process. Outcomes may include
        a full refund, a partial refund, or release of the bounty, at our
        reasonable discretion based on the circumstances. Nothing in this
        section makes us responsible for the services themselves.
      </p>

      <h2>5. User conduct and content</h2>
      <ul>
        <li>
          Post only lawful Quests; no services that are illegal, dangerous, or
          require a license the Business does not hold.
        </li>
        <li>
          Communicate through the Platform&apos;s chat until a Quest is claimed
          and contact details are revealed; do not use chat to move
          transactions off-platform.
        </li>
        <li>
          Reviews must reflect genuine experiences. You grant us a
          non-exclusive, worldwide, royalty-free license to display content you
          post (Quests, reviews, messages) for the purpose of operating and
          promoting the Platform.
        </li>
        <li>
          No harassment, discrimination, spam, scraping, or interference with
          the Platform&apos;s operation.
        </li>
      </ul>

      <h2>6. Independent contractors</h2>
      <p>
        Businesses are independent contractors. Nothing in these Terms creates
        an employment, agency, partnership, or joint-venture relationship
        between {SITE_NAME} and any user. Businesses set their own means and
        methods of work and are solely responsible for their taxes, insurance,
        equipment, and compliance with law.
      </p>

      <h2>7. Disputes between users — release of {SITE_NAME}</h2>
      <p>
        Disputes about the quality, timing, scope, or outcome of services are
        between the Client and the Business. We may, but are not obligated to,
        assist in resolving them (including through the escrow process). TO THE
        MAXIMUM EXTENT PERMITTED BY LAW, YOU RELEASE {LEGAL_ENTITY.toUpperCase()}{" "}
        AND ITS OFFICERS, EMPLOYEES, AND AGENTS FROM ALL CLAIMS, DEMANDS, AND
        DAMAGES OF EVERY KIND ARISING OUT OF OR CONNECTED WITH A DISPUTE
        BETWEEN USERS, INCLUDING DAMAGE TO PROPERTY, PERSONAL INJURY, OR
        UNSATISFACTORY SERVICES.
      </p>

      <h2>8. Disclaimers</h2>
      <p>
        THE PLATFORM IS PROVIDED &quot;AS IS&quot; AND &quot;AS
        AVAILABLE,&quot; WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED,
        INCLUDING MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND
        NON-INFRINGEMENT. WE DO NOT WARRANT THAT ANY BUSINESS OR CLIENT IS
        RELIABLE, QUALIFIED, OR TRUSTWORTHY, OR THAT THE PLATFORM WILL BE
        UNINTERRUPTED OR ERROR-FREE.
      </p>

      <h2>9. Limitation of liability</h2>
      <p>
        TO THE MAXIMUM EXTENT PERMITTED BY LAW, {LEGAL_ENTITY.toUpperCase()}{" "}
        WILL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL,
        CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS, DATA, OR
        GOODWILL, ARISING FROM YOUR USE OF THE PLATFORM OR ANY SERVICES
        ARRANGED THROUGH IT. OUR TOTAL LIABILITY FOR ANY CLAIM WILL NOT EXCEED
        THE GREATER OF (A) THE PLATFORM FEES YOU PAID US IN THE SIX MONTHS
        BEFORE THE CLAIM AROSE OR (B) ONE HUNDRED U.S. DOLLARS ($100).
      </p>

      <h2>10. Indemnification</h2>
      <p>
        You agree to defend, indemnify, and hold harmless {LEGAL_ENTITY} from
        claims, liabilities, and expenses (including reasonable attorneys&apos;
        fees) arising from your use of the Platform, your content, your
        services, or your violation of these Terms or of any law or third-party
        right.
      </p>

      <h2>11. Governing law and dispute resolution</h2>
      <p>
        These Terms are governed by the laws of the State of Arizona, without
        regard to conflict-of-law rules. Any dispute between you and{" "}
        {LEGAL_ENTITY} that cannot be resolved informally shall be resolved by
        binding arbitration in Tucson, Arizona, on an individual basis — class
        actions and class arbitrations are waived — except that either party
        may bring qualifying claims in small-claims court. You may opt out of
        this arbitration provision within 30 days of first accepting these
        Terms by emailing <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
      </p>

      <h2>12. Suspension and termination</h2>
      <p>
        We may suspend or terminate accounts that violate these Terms, create
        risk for other users, or abuse the escrow process. You may close your
        account at any time; obligations arising before closure (including
        pending Quests and payments) survive it.
      </p>

      <h2>13. Changes to these Terms</h2>
      <p>
        We may update these Terms from time to time. Material changes will be
        announced on the Platform, and continued use after changes take effect
        constitutes acceptance. The &quot;Last updated&quot; date above always
        reflects the current version.
      </p>

      <h2>14. Contact</h2>
      <p>
        Questions about these Terms:{" "}
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. See also our{" "}
        <Link href="/privacy">Privacy Policy</Link>.
      </p>
    </LegalShell>
  );
}
